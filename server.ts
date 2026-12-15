process.env.DISABLE_HMR = "true";
import http from "http";
import path from "path";
import express from "express";
import { GoogleGenAI } from "@google/genai";

const app = express();
app.use(express.json({ limit: "15mb" }));

app.use(
  (
    err: { type?: string; status?: number; message?: string } | null,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    if (err && err.type === "entity.too.large") {
      return res.status(413).json({
        error: "Photo is too large to process. Please try a closer shot.",
      });
    }
    if (err) {
      return res.status(err.status || 400).json({
        error: err.message || "Invalid request payload.",
      });
    }
    return next();
  },
);

const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || "";
const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const MODEL_ATTEMPT_TIMEOUT_MS = 16000;

function raceWithTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${ms}ms`));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

app.post("/api/scan-receipt", async (req, res) => {
  try {
    if (!apiKey) {
      return res.status(500).json({
        error: "Receipt scanning API key is not configured on the server.",
      });
    }

    const rawBase64 =
      typeof req.body?.imageBase64 === "string" ? req.body.imageBase64 : "";
    const imageBase64 = rawBase64.includes(",")
      ? rawBase64.split(",")[1] || ""
      : rawBase64;
    const mimeType =
      typeof req.body?.mimeType === "string" &&
      req.body.mimeType.startsWith("image/")
        ? req.body.mimeType
        : "image/jpeg";

    if (!imageBase64) {
      return res.status(400).json({ error: "Missing receipt image data." });
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const modelsToTry = ["gemini-3.5-flash-lite", "gemini-4-hydrogen"] as const;
    let lastError: unknown = null;
    let rawText: string | undefined;

    for (const model of modelsToTry) {
      const controller = new AbortController();
      try {
        const interactionPromise = ai.interactions.create(
          {
            model,
            input: [
              {
                type: "image",
                mime_type: mimeType,
                data: imageBase64,
              },
              {
                type: "text",
                text: `Extract receipt or payment slip details accurately. Identify the store/merchant name as merchant, the final total paid amount as a plain number, the 3-letter currency code (default BDT if unclear or ৳/Tk), the transaction date in YYYY-MM-DD (default ${todayIso} if illegible), and choose the single best matching category from: Food & Dining, Groceries, Shopping, Transport, Bills & Utilities, Housing & Rent, Health, Education, Entertainment, Other.`,
              },
            ],
            ...(model === "gemini-4-hydrogen"
              ? { generation_config: { thinking_level: "low" as const } }
              : {}),
            store: false,
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: {
                type: "object",
                properties: {
                  merchant: {
                    type: "string",
                    description: "Store or vendor name from receipt",
                  },
                  totalAmount: {
                    type: "number",
                    description: "Numeric total amount paid",
                  },
                  currency: {
                    type: "string",
                    description: "Currency code (BDT, USD, or EUR)",
                  },
                  date: {
                    type: "string",
                    description: "Date in YYYY-MM-DD format",
                  },
                  category: {
                    type: "string",
                    description:
                      "Best matching expense category from the allowed list",
                  },
                },
                required: [
                  "merchant",
                  "totalAmount",
                  "currency",
                  "date",
                  "category",
                ],
              },
            },
          },
          {
            signal: controller.signal,
            timeout: MODEL_ATTEMPT_TIMEOUT_MS,
          },
        );

        const interaction = await raceWithTimeout(
          interactionPromise,
          MODEL_ATTEMPT_TIMEOUT_MS,
          model,
        );

        if (interaction.output_text) {
          rawText = interaction.output_text;
          break;
        }
      } catch (err: unknown) {
        controller.abort();
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isTransient =
          msg.includes("503") ||
          msg.includes("UNAVAILABLE") ||
          msg.includes("429") ||
          msg.includes("high demand") ||
          msg.includes("timed out") ||
          msg.includes("aborted");
        if (!isTransient) {
          throw err;
        }
      }
    }

    if (!rawText) {
      if (lastError) {
        throw lastError;
      }
      return res
        .status(500)
        .json({ error: "Empty response from receipt scanner." });
    }

    const parsed = JSON.parse(rawText);
    return res.json(parsed);
  } catch (err: unknown) {
    console.error("Receipt scan error:", err);
    const rawMsg = err instanceof Error ? err.message : "Failed to scan receipt.";
    let friendlyMsg = rawMsg;
    try {
      const nested = JSON.parse(rawMsg) as { error?: { message?: string } };
      if (nested?.error?.message) {
        friendlyMsg = nested.error.message;
      }
    } catch {
      // keep rawMsg
    }
    if (friendlyMsg.includes("timed out") || friendlyMsg.includes("503")) {
      friendlyMsg =
        "The receipt scanner service is temporarily busy. Please tap Retry in a moment.";
    }
    return res.status(500).json({ error: friendlyMsg });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, "0.0.0.0", () => {
    console.log(
      `Server running on http://localhost:${port} with Gemini receipt scanning proxy.`,
    );
  });
}

startServer();
