// In dev, VITE_API_BASE_URL is usually unset (requests go through the /api
// proxy). In production it points directly at the deployed backend. Image
// paths returned by the API (e.g. "uploads/123.jpg") need the same origin
// prefixed on so the <img> tag can load them.
const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

/**
 * Resolve a possibly-relative image path from the backend (e.g.
 * "uploads/123.jpg" or "/uploads/123.jpg") into a URL the browser can load.
 * Leaves blob:, data:, and already-absolute http(s) URLs untouched.
 * Returns null if no path was given, so callers can skip rendering an <img>
 * instead of showing a broken-image icon.
 */
export function resolveImageUrl(path) {
  if (!path) return null;
  if (/^(blob:|data:|https?:\/\/)/.test(path)) return path;
  return `${API_ORIGIN}/${path.replace(/^\//, "")}`;
}
