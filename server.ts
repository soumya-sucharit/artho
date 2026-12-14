process.env.DISABLE_HMR = "true";
import http from "http";
import express from "express";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

const app = express();
app.use(express.json({ limit: "15mb" }));

const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || "";
const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.post("/api/scan-receipt", async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "Missing imageBase64 data." });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        {
          inlineData: {
            data: imageBase64,
            mimeType: mimeType || "image/jpeg",
          },
        },
        {
          text: "Extract receipt details. Identify merchant name as description, total amount, currency (default BDT), date in YYYY-MM-DD, and categorize into one of: Food & Dining, Groceries, Shopping, Transport, Entertainment, Utilities, Healthcare, Personal, Other.",
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            merchant: {
              type: Type.STRING,
              description: "Store or vendor name from receipt",
            },
            totalAmount: {
              type: Type.NUMBER,
              description: "Numeric total amount paid",
            },
            currency: {
              type: Type.STRING,
              description: "Currency code (e.g. BDT, USD)",
            },
            date: {
              type: Type.STRING,
              description: "Date in YYYY-MM-DD format",
            },
            category: {
              type: Type.STRING,
              description: "Best matching expense category",
            },
          },
          required: ["merchant", "totalAmount", "currency", "date", "category"],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      return res.status(500).json({ error: "Empty response from Gemini." });
    }

    const parsed = JSON.parse(rawText);
    return res.json(parsed);
  } catch (err: any) {
    console.error("Receipt scan error:", err);
    return res.status(500).json({ error: err.message || "Failed to scan receipt." });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === "production") {
    app.use(express.static("dist"));
  } else {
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

  httpServer.listen(3000, "0.0.0.0", () => {
    console.log("Server running on http://localhost:3000 with Gemini receipt scanning proxy.");
  });
}

startServer();
