import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, Loader2, Upload, X } from "lucide-react";
import { CurrencyCode, TransactionType } from "../types/ledger";
import { ModalShell } from "./FluidSheet";

interface ScanReceiptModalProps {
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

export const ScanReceiptModal: React.FC<ScanReceiptModalProps> = ({
  onClose,
  onExtracted,
}) => {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const processImageFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setPreviewUrl(dataUrl);
      const base64 = dataUrl.split(",")[1];

      setScanning(true);
      setError(null);

      try {
        const res = await fetch("/api/scan-receipt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: base64,
            mimeType: file.type,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to extract receipt details.");
        }

        const amountPoisha = Math.round(Number(data.totalAmount || 0) * 100);
        onExtracted({
          amountPoisha: amountPoisha > 0 ? amountPoisha : 1000,
          description: data.merchant || "Scanned Receipt",
          category: data.category || "Groceries",
          dateIso: data.date || new Date().toISOString().slice(0, 10),
          currency: (data.currency as CurrencyCode) || "BDT",
          type: "EXPENSE",
        });
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Could not read receipt. Try another photo.");
        setScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <ModalShell onClose={onClose} maxWidthClass="max-w-md">
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="type-feature-title text-[var(--text-primary)]">
            Scan Receipt with AI
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scanner"
            className="artho-press w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="type-body text-[var(--text-muted)] text-xs">
          Take a photo of your shopping or grocery slip or upload an image. Gemini AI will instantly extract the merchant, total, and category.
        </p>

        {previewUrl ? (
          <div className="relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-black/5 aspect-[4/3] flex items-center justify-center">
            <img
              src={previewUrl}
              alt="Receipt preview"
              className="w-full h-full object-contain"
            />
            {scanning && (
              <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-white">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                <span className="text-xs font-semibold tracking-wide">
                  Scanning receipt & extracting items...
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="artho-card artho-press rounded-2xl p-5 flex flex-col items-center justify-center gap-3 text-center cursor-pointer hover:border-[var(--accent)]"
            >
              <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-fg)] flex items-center justify-center border border-[var(--accent)]/20">
                <Camera className="w-6 h-6" />
              </div>
              <div>
                <p className="type-feature-title text-sm">Click Photo</p>
                <p className="type-meta text-[var(--text-muted)] mt-0.5">Use camera</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="artho-card artho-press rounded-2xl p-5 flex flex-col items-center justify-center gap-3 text-center cursor-pointer hover:border-[var(--accent)]"
            >
              <div className="w-12 h-12 rounded-2xl bg-[var(--surface-subtle)] text-[var(--text-primary)] flex items-center justify-center border border-[var(--border-subtle)]">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="type-feature-title text-sm">Upload Image</p>
                <p className="type-meta text-[var(--text-muted)] mt-0.5">From gallery</p>
              </div>
            </button>
          </div>
        )}

        {/* Hidden inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void processImageFile(file);
          }}
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void processImageFile(file);
          }}
        />

        {error && (
          <p role="alert" className="type-meta font-medium text-[var(--expense-fg)] text-center">
            {error}
          </p>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="artho-glass-chip artho-press px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
