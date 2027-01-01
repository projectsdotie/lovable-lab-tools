export interface UrlValidationResult {
  valid: boolean;
  url?: string;
  error?: string;
}

const SCHEME_PREFIX_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

/** Validate and normalise a preview URL, allowing only HTTPS or local HTTP. */
export function validatePreviewUrl(raw: string): UrlValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: "Please enter a URL." };
  }

  const candidate = SCHEME_PREFIX_RE.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { valid: false, error: "Please enter a valid web address." };
  }

  if (parsed.protocol === "https:") {
    return { valid: true, url: parsed.toString() };
  }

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
