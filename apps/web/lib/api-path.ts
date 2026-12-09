/**
 * Safe API paths. Ids reach us from URLs and form fields, and a value like
 * "../billing/cancel?" placed into `/community/${id}/join` turns into
 * `POST /billing/cancel`, sent with the signed-in user's token. Encoding is
 * not enough on its own ("..", "%2e%2e" are still dot segments), so only
 * plain ids get through.
 */

/** Our ids are cuid / uuid (Supabase user ids): letters, digits, "-" and "_". */
const SAFE_ID = /^[A-Za-z0-9_-]{1,64}$/;

export function isSafeId(value: unknown): value is string {
  return typeof value === "string" && SAFE_ID.test(value);
}

export class UnsafeIdError extends Error {
  constructor() {
    super("UNSAFE_ID");
    this.name = "UnsafeIdError";
  }
}

/**
 * Tagged template for API paths: apiPath`/community/${id}/join`.
 * Throws UnsafeIdError when any interpolated value is not a plain id.
 */
export function apiPath(
  strings: TemplateStringsArray,
  ...values: unknown[]
): string {
  let path = strings[0];
  values.forEach((value, i) => {
    if (!isSafeId(value)) throw new UnsafeIdError();
    path += value + strings[i + 1];
  });
  return path;
}
