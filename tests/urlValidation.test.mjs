import test from "node:test";
import assert from "node:assert/strict";

const SCHEME_PREFIX_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

function validatePreviewUrl(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: false, error: "Please enter a URL." };
  const candidate = SCHEME_PREFIX_RE.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { valid: false, error: "Please enter a valid web address." };
  }
  if (parsed.protocol === "https:") return { valid: true, url: parsed.toString() };
  if (
    parsed.protocol === "http:" &&
    (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
  ) {
    return { valid: true, url: parsed.toString() };
  }
  return {
    valid: false,
    error: "Only HTTPS URLs (or localhost HTTP for local testing) are allowed.",
  };
}

test("accepts valid HTTPS URLs", () => {
  const res = validatePreviewUrl("https://aibuild.club/demo");
  assert.equal(res.valid, true);
  assert.equal(res.url, "https://aibuild.club/demo");
});

test("prepends https:// to bare domains", () => {
  const res = validatePreviewUrl("bizop.ie");
  assert.equal(res.valid, true);
  assert.equal(res.url, "https://bizop.ie/");
});

test("allows http://localhost and http://127.0.0.1 for local dev", () => {
  assert.equal(validatePreviewUrl("http://localhost:8080").valid, true);
  assert.equal(validatePreviewUrl("http://127.0.0.1:5173").valid, true);
});

test("rejects javascript:, data:, file:, and non-local http:", () => {
  assert.equal(validatePreviewUrl("javascript:alert(1)").valid, false);
  assert.equal(validatePreviewUrl("data:text/html,<h1>x</h1>").valid, false);
  assert.equal(validatePreviewUrl("file:///etc/passwd").valid, false);
  assert.equal(validatePreviewUrl("http://example.com").valid, false);
});

test("rejects empty or malformed input", () => {
  assert.equal(validatePreviewUrl("   ").valid, false);
  assert.equal(validatePreviewUrl("not a valid url :::").valid, false);
});
