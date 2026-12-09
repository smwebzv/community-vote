const TRANSIENT_CODES = new Set([
  'EAI_AGAIN',
  'ENOTFOUND',
  'ECONNRESET',
  'ETIMEDOUT',
  'ECONNREFUSED',
  'P1001',
  'P1017',
]);

export function isTransientDbError(error: unknown): boolean {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const message = error instanceof Error ? error.message : String(error ?? '');
  return (
    TRANSIENT_CODES.has(code) ||
    /EAI_AGAIN|getaddrinfo|Can't reach database/i.test(message)
  );
}
