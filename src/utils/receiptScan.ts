import {
  CurrencyCode,
  DEFAULT_EXPENSE_CATEGORIES,
  SUPPORTED_CURRENCIES,
  TransactionType,
} from "../types/ledger";
import { getTodayDateIso, isValidDateIso } from "./finance";

export const MAX_RECEIPT_IMAGE_DIMENSION = 1600;
export const RECEIPT_JPEG_QUALITY = 0.82;

const IMAGE_EXTENSION_PATTERN =
  /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif)$/i;

const CATEGORY_ALIASES: Record<string, string> = {
  food: "Food & Dining",
  dining: "Food & Dining",
  restaurant: "Food & Dining",
  cafe: "Food & Dining",
  "food & dining": "Food & Dining",
  groceries: "Groceries",
  grocery: "Groceries",
  supermarket: "Groceries",
  shopping: "Shopping",
  retail: "Shopping",
  transport: "Transport",
  transportation: "Transport",
  travel: "Transport",
  fuel: "Transport",
  ride: "Transport",
  utilities: "Bills & Utilities",
  bills: "Bills & Utilities",
  "bills & utilities": "Bills & Utilities",
  internet: "Bills & Utilities",
  electricity: "Bills & Utilities",
  housing: "Housing & Rent",
  rent: "Housing & Rent",
  "housing & rent": "Housing & Rent",
  health: "Health",
  healthcare: "Health",
  medical: "Health",
  pharmacy: "Health",
  education: "Education",
  books: "Education",
  entertainment: "Entertainment",
  movies: "Entertainment",
  personal: "Other",
  other: "Other",
};

export function isSupportedReceiptImageFile(file: {
  type?: string | null;
  name?: string | null;
}): boolean {
  const mime = (file.type ?? "").trim().toLowerCase();
  if (mime.startsWith("image/")) {
    return true;
  }
  const name = (file.name ?? "").trim();
  const isAmbiguousMime = !mime || mime === "application/octet-stream";
  if (isAmbiguousMime && IMAGE_EXTENSION_PATTERN.test(name)) {
    return true;
  }
  // Android camera capture intents and content URIs sometimes report empty or octet-stream MIME with no image extension
  if (isAmbiguousMime && name.length > 0 && (!name.includes(".") || /\.tmp$/i.test(name))) {
    return true;
  }
  return false;
}

const EXTENSION_MIME_MAP: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  bmp: "image/bmp",
  heic: "image/heic",
  heif: "image/heif",
  avif: "image/avif",
};

export function inferReceiptImageMimeType(
  file: { type?: string | null; name?: string | null },
  headerMime?: string | null,
): string {
  const fileMime = (file.type ?? "").trim().toLowerCase();
  if (fileMime.startsWith("image/")) {
    return fileMime;
  }
  const normalizedHeader = (headerMime ?? "").trim().toLowerCase();
  if (normalizedHeader.startsWith("image/")) {
    return normalizedHeader;
  }
  const name = (file.name ?? "").trim().toLowerCase();
  const extMatch = name.match(/\.([a-z0-9]+)$/);
  if (extMatch && EXTENSION_MIME_MAP[extMatch[1]]) {
    return EXTENSION_MIME_MAP[extMatch[1]];
  }
  return "image/jpeg";
}

export function computeResizedImageDimensions(
  width: number,
  height: number,
  maxDimension: number = MAX_RECEIPT_IMAGE_DIMENSION,
): { width: number; height: number } {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return { width: 1, height: 1 };
  }
  const longest = Math.max(width, height);
  if (longest <= maxDimension) {
    return { width: Math.round(width), height: Math.round(height) };
  }
  const scale = maxDimension / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function normalizeReceiptCategory(rawCategory: unknown): string {
  if (typeof rawCategory !== "string") return "Groceries";
  const trimmed = rawCategory.trim().slice(0, 40);
  if (!trimmed) return "Groceries";

  const exactMatch = DEFAULT_EXPENSE_CATEGORIES.find(
    (c) => c.toLowerCase() === trimmed.toLowerCase(),
  );
  if (exactMatch) return exactMatch;

  const alias = CATEGORY_ALIASES[trimmed.toLowerCase()];
  if (alias) return alias;

  return trimmed;
}

export function normalizeReceiptCurrency(
  rawCurrency: unknown,
  fallbackCurrency: CurrencyCode = "BDT",
): CurrencyCode {
  if (typeof rawCurrency !== "string") return fallbackCurrency;
  const upper = rawCurrency.trim().toUpperCase();
  if (upper === "৳" || upper === "TK" || upper === "TAKA") return "BDT";
  if (upper === "$" || upper === "US$") return "USD";
  if (upper === "€") return "EUR";
  if (SUPPORTED_CURRENCIES.includes(upper as CurrencyCode)) {
    return upper as CurrencyCode;
  }
  return fallbackCurrency;
}

export interface NormalizedScannedReceipt {
  amountPoisha: number;
  description: string;
  category: string;
  dateIso: string;
  currency: CurrencyCode;
  type: TransactionType;
}

export function normalizeScannedReceiptPayload(
  raw: unknown,
  fallbackCurrency: CurrencyCode = "BDT",
  todayIso: string = getTodayDateIso(),
): NormalizedScannedReceipt {
  const record =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const numericTotal = Number(record.totalAmount);
  const amountPoisha =
    Number.isFinite(numericTotal) && numericTotal > 0
      ? Math.round(numericTotal * 100)
      : 0;

  const rawMerchant =
    typeof record.merchant === "string" ? record.merchant.trim() : "";
  const description = (rawMerchant || "Scanned Receipt").slice(0, 120);

  const rawDate = typeof record.date === "string" ? record.date.trim() : "";
  const dateIso = isValidDateIso(rawDate) ? rawDate : todayIso;

  return {
    amountPoisha,
    description,
    category: normalizeReceiptCategory(record.category),
    dateIso,
    currency: normalizeReceiptCurrency(record.currency, fallbackCurrency),
    type: "EXPENSE",
  };
}

export function extractApiErrorMessage(
  rawBody: string,
  status: number,
): string {
  if (rawBody) {
    try {
      const parsed = JSON.parse(rawBody) as {
        error?: unknown;
        message?: unknown;
      };
      if (typeof parsed.error === "string" && parsed.error.trim()) {
        const trimmed = parsed.error.trim();
        if (trimmed.startsWith("{")) {
          try {
            const inner = JSON.parse(trimmed) as {
              error?: { message?: unknown };
            };
            if (typeof inner?.error?.message === "string" && inner.error.message.trim()) {
              return inner.error.message.trim();
            }
          } catch {
            // Fall through to trimmed string
          }
        }
        return trimmed;
      }
      if (typeof parsed.message === "string" && parsed.message.trim()) {
        return parsed.message.trim();
      }
    } catch {
      // Non-JSON body (e.g. HTML 413/404/502 response)
    }
  }
  if (status === 413) {
    return "Photo is too large for upload. Please try a clearer closer shot.";
  }
  if (status === 404 || status === 405) {
    return "Receipt scanner service is unavailable right now.";
  }
  return "Could not scan receipt right now. Please try another photo.";
}
