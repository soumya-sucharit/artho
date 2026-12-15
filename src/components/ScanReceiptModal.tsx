import React, { useId, useRef, useState } from "react";
import {
  Camera,
  FileImage,
  Loader2,
  RefreshCw,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";
import { CurrencyCode, TransactionType } from "../types/ledger";
import {
  MAX_RECEIPT_IMAGE_DIMENSION,
  RECEIPT_JPEG_QUALITY,
  computeResizedImageDimensions,
  extractApiErrorMessage,
  inferReceiptImageMimeType,
  isSupportedReceiptImageFile,
  normalizeScannedReceiptPayload,
} from "../utils/receiptScan";
import { ModalShell } from "./FluidSheet";

interface ScanReceiptModalProps {
  fallbackCurrency?: CurrencyCode;
  onClose: () => void;
  onExtracted: (payload: {
    amountPoisha: number;
    description: string;
    category: string;
    dateIso: string;
    currency: CurrencyCode;
    type: TransactionType;
  }) => void;
}

const MAX_RAW_FALLBACK_BYTES = 10 * 1024 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string" && reader.result.includes(",")) {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image file."));
      }
    };
    reader.onerror = () => {
      reject(new Error("Could not read image from device."));
    };
    reader.readAsDataURL(file);
  });
}

async function loadImageElement(file: File): Promise<HTMLImageElement> {
  const objectUrl = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Image decode failed."));
      img.src = objectUrl;
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function prepareReceiptImagePayload(file: File): Promise<{
  previewDataUrl: string;
  imageBase64: string;
  mimeType: string;
}> {
  try {
    let source: ImageBitmap | HTMLImageElement;
    let srcWidth: number;
    let srcHeight: number;
    let shouldCloseBitmap = false;

    if (typeof createImageBitmap === "function") {
      try {
        const bitmap = await createImageBitmap(file, {
          imageOrientation: "from-image",
        });
        source = bitmap;
        srcWidth = bitmap.width;
        srcHeight = bitmap.height;
        shouldCloseBitmap = true;
      } catch {
        const img = await loadImageElement(file);
        source = img;
        srcWidth = img.naturalWidth || img.width;
        srcHeight = img.naturalHeight || img.height;
      }
    } else {
      const img = await loadImageElement(file);
      source = img;
      srcWidth = img.naturalWidth || img.width;
      srcHeight = img.naturalHeight || img.height;
    }

    try {
      const { width, height } = computeResizedImageDimensions(
        srcWidth,
        srcHeight,
        MAX_RECEIPT_IMAGE_DIMENSION,
      );
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Canvas unavailable");
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(source, 0, 0, width, height);

      let jpegDataUrl = canvas.toDataURL("image/jpeg", RECEIPT_JPEG_QUALITY);
      let base64 = jpegDataUrl.split(",")[1];
      if (!base64) {
        throw new Error("Failed to encode compressed receipt.");
      }

      if (base64.length > 2_500_000) {
        const compactDims = computeResizedImageDimensions(width, height, 1200);
        canvas.width = compactDims.width;
        canvas.height = compactDims.height;
        const compactCtx = canvas.getContext("2d");
        if (compactCtx) {
          compactCtx.fillStyle = "#FFFFFF";
          compactCtx.fillRect(0, 0, compactDims.width, compactDims.height);
          compactCtx.drawImage(
            source,
            0,
            0,
            compactDims.width,
            compactDims.height,
          );
          const compactUrl = canvas.toDataURL("image/jpeg", 0.72);
          const compactBase64 = compactUrl.split(",")[1];
          if (compactBase64) {
            jpegDataUrl = compactUrl;
            base64 = compactBase64;
          }
        }
      }

      return {
        previewDataUrl: jpegDataUrl,
        imageBase64: base64,
        mimeType: "image/jpeg",
      };
    } finally {
      if (shouldCloseBitmap && "close" in source) {
        source.close();
      }
    }
  } catch {
    if (file.size > MAX_RAW_FALLBACK_BYTES) {
      throw new Error(
        "Photo is too large to process. Please take a closer or lower-resolution shot.",
      );
    }
    const rawDataUrl = await readFileAsDataUrl(file);
    const [header, base64] = rawDataUrl.split(",");
    if (!base64) {
      throw new Error("Could not read receipt image data.");
    }
    const headerMimeMatch = header.match(/^data:([^;]+);/i);
    const mimeType = inferReceiptImageMimeType(file, headerMimeMatch?.[1]);
    return {
      previewDataUrl: rawDataUrl,
      imageBase64: base64,
      mimeType,
    };
  }
}

export const ScanReceiptModal: React.FC<ScanReceiptModalProps> = ({
  fallbackCurrency = "BDT",
  onClose,
  onExtracted,
}) => {
  const cameraInputId = useId();
  const galleryInputId = useId();
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoadFailed, setPreviewLoadFailed] = useState(false);
  const [lastPayload, setLastPayload] = useState<{
    previewDataUrl: string;
    imageBase64: string;
    mimeType: string;
  } | null>(null);

  const resetCapture = () => {
    if (scanning) return;
    setPreviewUrl(null);
    setPreviewLoadFailed(false);
    setLastPayload(null);
    setError(null);
  };

  const scanPreparedImage = async (prepared: {
    previewDataUrl: string;
    imageBase64: string;
    mimeType: string;
  }) => {
    setScanning(true);
    setError(null);
    setPreviewLoadFailed(false);
    setPreviewUrl(prepared.previewDataUrl);
    setLastPayload(prepared);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 42000);

    try {
      const res = await fetch("/api/scan-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: prepared.imageBase64,
          mimeType: prepared.mimeType,
        }),
        signal: controller.signal,
      });

      const rawText = await res.text();
      if (!res.ok) {
        throw new Error(extractApiErrorMessage(rawText, res.status));
      }

      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        throw new Error("Received an invalid response while scanning receipt.");
      }

      const normalized = normalizeScannedReceiptPayload(
        parsedJson,
        fallbackCurrency,
      );

      onExtracted(normalized);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Receipt scan timed out. Check your connection and try again.");
      } else if (err instanceof Error && err.message) {
        setError(err.message);
      } else {
        setError("Could not read receipt. Please try another photo.");
      }
      setScanning(false);
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const processImageFile = async (file: File) => {
    if (!isSupportedReceiptImageFile(file)) {
      setError("Please select a valid image file (JPG, PNG, WEBP, or HEIC).");
      return;
    }

    setScanning(true);
    setError(null);

    try {
      const prepared = await prepareReceiptImagePayload(file);
      await scanPreparedImage(prepared);
    } catch (err: unknown) {
      if (err instanceof Error && err.message) {
        setError(err.message);
      } else {
        setError("Could not read receipt. Please try another photo.");
      }
      setScanning(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.currentTarget.value = "";
    if (file) {
      void processImageFile(file);
    }
  };

  return (
    <ModalShell
      titleId="scan-receipt-title"
      onClose={scanning ? undefined : onClose}
      maxWidthClass="max-w-md"
    >
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="scan-receipt-title"
            className="type-feature-title text-[var(--text-primary)]"
          >
            Scan Receipt
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={scanning}
            aria-label="Close scanner"
            className="artho-press w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] disabled:opacity-40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="type-body text-[var(--text-muted)] text-xs">
          Take a photo of your payment slip or choose an image from your gallery to auto-fill merchant, total, date, and category.
        </p>

        {/* Keep file inputs mounted outside conditional UI so mobile camera intents never lose DOM identity */}
        <input
          ref={cameraInputRef}
          id={cameraInputId}
          type="file"
          accept="image/*"
          capture="environment"
          disabled={scanning}
          onChange={handleFileChange}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        />
        <input
          ref={galleryInputRef}
          id={galleryInputId}
          type="file"
          accept="image/*"
          disabled={scanning}
          onChange={handleFileChange}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        />

        {previewUrl || scanning ? (
          <div className="relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-black/5 aspect-[4/3] flex items-center justify-center">
            {previewUrl && !previewLoadFailed ? (
              <img
                src={previewUrl}
                alt="Receipt preview"
                referrerPolicy="no-referrer"
                onError={() => setPreviewLoadFailed(true)}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 text-[var(--text-muted)] px-4 text-center">
                <FileImage className="w-9 h-9 text-[var(--accent-fg)]" />
                <span className="text-xs font-medium">
                  Receipt photo ready to scan
                </span>
              </div>
            )}
            {scanning && (
              <div className="absolute inset-0 bg-black/45 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-white px-4 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                <span className="text-xs font-semibold tracking-wide">
                  Scanning receipt & extracting details...
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <label
              htmlFor={cameraInputId}
              data-no-sheet-drag="true"
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  cameraInputRef.current?.click();
                }
              }}
              className="artho-card artho-card-interactive artho-press rounded-2xl p-5 flex flex-col items-center justify-center gap-3 text-center cursor-pointer hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-fg)] flex items-center justify-center border border-[var(--accent)]/20">
                <Camera className="w-6 h-6" />
              </div>
              <div>
                <p className="type-feature-title text-sm">Click Photo</p>
                <p className="type-meta text-[var(--text-muted)] mt-0.5">
                  Use camera
                </p>
              </div>
            </label>

            <label
              htmlFor={galleryInputId}
              data-no-sheet-drag="true"
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  galleryInputRef.current?.click();
                }
              }}
              className="artho-card artho-card-interactive artho-press rounded-2xl p-5 flex flex-col items-center justify-center gap-3 text-center cursor-pointer hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <div className="w-12 h-12 rounded-2xl bg-[var(--surface-subtle)] text-[var(--text-primary)] flex items-center justify-center border border-[var(--border-subtle)]">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="type-feature-title text-sm">Upload Image</p>
                <p className="type-meta text-[var(--text-muted)] mt-0.5">
                  From gallery
                </p>
              </div>
            </label>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--expense-border)] bg-[var(--expense-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--expense-fg)] text-center"
          >
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          {error && lastPayload && !scanning && (
            <button
              type="button"
              onClick={() => void scanPreparedImage(lastPayload)}
              className="artho-btn-primary artho-press px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
          {previewUrl && !scanning && (
            <button
              type="button"
              onClick={resetCapture}
              className="artho-glass-chip artho-press px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Try Another Photo</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            disabled={scanning}
            className="artho-glass-chip artho-press px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
