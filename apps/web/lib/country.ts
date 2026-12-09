/**
 * The visitor's country from the request headers, or undefined when unknown.
 *
 * Unknown means "do not tell Paddle": Paddle.PricePreview() then works out the
 * location from the visitor's IP by itself. We never invent a placeholder code.
 *
 * - x-vercel-ip-country: set by Vercel
 * - cf-ipcountry: set by Cloudflare (when the site is proxied through it)
 * Behind plain Caddy neither exists, so detection falls back to Paddle.
 */
const NOT_A_COUNTRY = new Set(["XX", "T1"]); // Cloudflare: unknown / Tor

export function detectCountry(headers: Headers): string | undefined {
  const raw =
    headers.get("x-vercel-ip-country") ?? headers.get("cf-ipcountry") ?? "";
  const code = raw.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) && !NOT_A_COUNTRY.has(code) ? code : undefined;
}
