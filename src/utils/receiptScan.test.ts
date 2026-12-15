import test from "node:test";
import assert from "node:assert/strict";
import {
  computeResizedImageDimensions,
  extractApiErrorMessage,
  inferReceiptImageMimeType,
  isSupportedReceiptImageFile,
  normalizeReceiptCategory,
  normalizeReceiptCurrency,
  normalizeScannedReceiptPayload,
} from "./receiptScan";

test("isSupportedReceiptImageFile accepts standard images and mobile empty-MIME camera files", () => {
  assert.equal(
    isSupportedReceiptImageFile({ type: "image/jpeg", name: "IMG_1023.jpg" }),
    true,
  );
  assert.equal(
    isSupportedReceiptImageFile({ type: "image/heic", name: "IMG_1023.HEIC" }),
    true,
  );
  assert.equal(
    isSupportedReceiptImageFile({ type: "", name: "receipt.jpg" }),
    true,
  );
  assert.equal(
    isSupportedReceiptImageFile({ type: "application/octet-stream", name: "slip.heif" }),
    true,
  );
  assert.equal(
    isSupportedReceiptImageFile({ type: "", name: "camera_capture_temp" }),
    true,
  );
  assert.equal(
    isSupportedReceiptImageFile({ type: "application/octet-stream", name: "IMG_CAM_CAPTURE" }),
    true,
  );
  assert.equal(
    isSupportedReceiptImageFile({ type: "application/octet-stream", name: "statement.pdf" }),
    false,
  );
  assert.equal(
    isSupportedReceiptImageFile({ type: "application/pdf", name: "statement.pdf" }),
    false,
  );
});

test("inferReceiptImageMimeType resolves MIME from file.type, data URI header, or extension", () => {
  assert.equal(
    inferReceiptImageMimeType({ type: "image/png", name: "receipt.bin" }),
    "image/png",
  );
  assert.equal(
    inferReceiptImageMimeType({ type: "", name: "IMG_2026.HEIC" }),
    "image/heic",
  );
  assert.equal(
    inferReceiptImageMimeType(
      { type: "application/octet-stream", name: "slip.webp" },
      "image/webp",
    ),
    "image/webp",
  );
  assert.equal(
    inferReceiptImageMimeType({ type: "", name: "camera_capture" }),
    "image/jpeg",
  );
});

test("computeResizedImageDimensions preserves aspect ratio and caps longest edge", () => {
  assert.deepEqual(computeResizedImageDimensions(4000, 3000, 1600), {
    width: 1600,
    height: 1200,
  });
  assert.deepEqual(computeResizedImageDimensions(3000, 4000, 1600), {
    width: 1200,
    height: 1600,
  });
  assert.deepEqual(computeResizedImageDimensions(800, 600, 1600), {
    width: 800,
    height: 600,
  });
});

test("normalizeReceiptCategory maps aliases and aligns with Artho default categories", () => {
  assert.equal(normalizeReceiptCategory("groceries"), "Groceries");
  assert.equal(normalizeReceiptCategory("Healthcare"), "Health");
  assert.equal(normalizeReceiptCategory("Utilities"), "Bills & Utilities");
  assert.equal(normalizeReceiptCategory("Restaurant"), "Food & Dining");
  assert.equal(normalizeReceiptCategory(""), "Groceries");
});

test("normalizeReceiptCurrency handles symbols and unsupported currencies gracefully", () => {
  assert.equal(normalizeReceiptCurrency("bdt", "USD"), "BDT");
  assert.equal(normalizeReceiptCurrency("৳", "USD"), "BDT");
  assert.equal(normalizeReceiptCurrency("GBP", "BDT"), "BDT");
  assert.equal(normalizeReceiptCurrency("usd", "BDT"), "USD");
});

test("normalizeScannedReceiptPayload sanitizes merchant, amount, and invalid dates", () => {
  const normalized = normalizeScannedReceiptPayload(
    {
      merchant: "  Shwapno Super Shop  ",
      totalAmount: 1450.5,
      currency: "BDT",
      date: "not-a-date",
      category: "Grocery",
    },
    "BDT",
    "2026-12-15",
  );
  assert.deepEqual(normalized, {
    amountPoisha: 145050,
    description: "Shwapno Super Shop",
    category: "Groceries",
    dateIso: "2026-12-15",
    currency: "BDT",
    type: "EXPENSE",
  });

  const zeroPayload = normalizeScannedReceiptPayload(
    { merchant: "", totalAmount: -5 },
    "BDT",
    "2026-12-15",
  );
  assert.equal(zeroPayload.amountPoisha, 0);
  assert.equal(zeroPayload.description, "Scanned Receipt");
});

test("extractApiErrorMessage handles JSON errors and non-JSON HTML error pages", () => {
  assert.equal(
    extractApiErrorMessage('{"error":"Model quota exceeded"}', 500),
    "Model quota exceeded",
  );
  assert.equal(
    extractApiErrorMessage("<html><body>413 Request Entity Too Large</body></html>", 413),
    "Photo is too large for upload. Please try a clearer closer shot.",
  );
  assert.equal(
    extractApiErrorMessage("<!doctype html><html>Not Found</html>", 404),
    "Receipt scanner service is unavailable right now.",
  );
  assert.equal(
    extractApiErrorMessage(
      '{"error":"{\\"error\\":{\\"code\\":503,\\"message\\":\\"High demand\\"}}"}',
      500,
    ),
    "High demand",
  );
});
