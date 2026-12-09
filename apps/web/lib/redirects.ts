/**
 * Checks for addresses we send the browser to that came from outside: the
 * ?next= of the login link, and the address Supabase gives back after
 * "Allow Claude?". Both are parsed the way the browser will read them, so
 * tricks such as "//evil.com", "/\evil.com" or a tab inside the path count
 * as what they really are.
 */

const BASE = "https://this.site";

/** A path on this site, ready for redirect(); null for anything else. */
export function safeNextPath(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  try {
    const url = new URL(value, BASE);
    return url.origin === BASE ? url.pathname + url.search + url.hash : null;
  } catch {
    return null;
  }
}

/** An http(s) address (never javascript: and the like); null otherwise. */
export function httpUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}
