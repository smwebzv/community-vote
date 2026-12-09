import {
  BadGatewayException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Environment, Paddle } from '@paddle/paddle-node-sdk';
import type { PaddleEnvironment } from '@community-vote/shared';

const logger = new Logger('Paddle');

export type PaddleEnv = PaddleEnvironment;

function cleanEnv(raw?: string): string | undefined {
  if (!raw) return undefined;
  let value = raw.replace(/^\uFEFF/, '').replace(/[\r\n\t]/g, '').trim();
  value = value.replace(/^["']+|["']+$/g, '').trim();
  value = value.replace(/^bearer\s+/i, '').trim();
  value = value.replace(/\s+/g, '');
  return value || undefined;
}

function envSuffix(): '_SANDBOX' | '_LIVE' | null {
  const value = process.env.PADDLE_ENV?.trim().toLowerCase();
  if (value === 'sandbox' || value === 'test' || value === 'dev') {
    return '_SANDBOX';
  }
  if (value === 'production' || value === 'live') return '_LIVE';
  return null;
}

/**
 * Reads a Paddle setting for the active environment.
 * `PADDLE_ENV=sandbox|test|dev` uses `NAME_SANDBOX`, then unsuffixed `NAME`.
 * `PADDLE_ENV=production|live` uses `NAME_LIVE`, then unsuffixed `NAME`.
 */
export function paddleEnvValue(name: string): string | undefined {
  const suffix = envSuffix();
  const candidates = suffix
    ? [process.env[`${name}${suffix}`], process.env[name]]
    : [process.env[name]];
  for (const raw of candidates) {
    const cleaned = cleanEnv(raw);
    if (cleaned) return cleaned;
  }
  return undefined;
}

/**
 * Strip quotes, CR/LF, a duplicated "Bearer " and stray whitespace from
 * docker/.env copies. Paddle treats any of those as a malformed header.
 */
export function paddleApiKey(): string | undefined {
  return paddleEnvValue('PADDLE_API_KEY');
}

function describeApiKey(key: string) {
  return `length=${key.length} prefix=${key.slice(0, 16)} underscores=${(key.match(/_/g) ?? []).length}`;
}

/**
 * Which Paddle account we talk to. Deliberately has NO default: a missing or
 * misspelled value must fail loudly instead of silently using the wrong account.
 */
export function paddleEnv(): PaddleEnv {
  const suffix = envSuffix();
  if (suffix === '_SANDBOX') return 'sandbox';
  if (suffix === '_LIVE') return 'production';
  const value = process.env.PADDLE_ENV;
  throw new Error(
    `PADDLE_ENV must be "sandbox" or "production" (aliases: test, dev, live; got ${value ? `"${value}"` : 'nothing'}).`,
  );
}

/**
 * Startup check: refuses to boot when billing is switched on but the
 * environment is unset/invalid or the keys belong to the other environment.
 */
export function assertPaddleConfig() {
  if (!paddleApiKey()) return; // billing is off
  const env = paddleEnv();
  const sandbox = env === 'sandbox';
  const apiKey = paddleApiKey()!;
  const token = paddleEnvValue('PADDLE_CLIENT_TOKEN');

  const keyPrefix = sandbox ? 'pdl_sdbx_apikey_' : 'pdl_live_apikey_';
  if (!apiKey.startsWith(keyPrefix) || apiKey.length < 40) {
    throw new Error(
      `PADDLE_API_KEY does not look like a ${env} Billing API key (need ${keyPrefix}… from Developer Tools > Authentication).`,
    );
  }
  if (token && !token.startsWith(sandbox ? 'test_' : 'live_')) {
    throw new Error(
      `PADDLE_CLIENT_TOKEN does not look like a ${env} token (PADDLE_ENV=${env}).`,
    );
  }
}

export const paddleBaseUrl = () =>
  paddleEnv() === 'production'
    ? 'https://api.paddle.com'
    : 'https://sandbox-api.paddle.com';

export const paddleConfigured = () => Boolean(paddleApiKey());

/** Thin wrapper over the Paddle Billing REST API. Returns the `data` field. */
export async function paddleRequest<T = any>(
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  body?: unknown,
): Promise<T> {
  const key = paddleApiKey();
  if (!key) {
    throw new ServiceUnavailableException({
      code: 'BILLING_NOT_CONFIGURED',
      message: 'Billing is not available yet.',
    });
  }

  // Match the official SDK: scheme is lowercase "bearer", and GET has no
  // Content-Type (a JSON content-type on an empty GET is a malformed request).
  const headers: Record<string, string> = {
    Authorization: `bearer ${key}`,
    'Paddle-Version': '1',
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${paddleBaseUrl()}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });

  const json: any = await res.json().catch(() => null);

  if (!res.ok) {
    const code = json?.error?.code ?? res.status;
    const detail = json?.error?.detail ?? `HTTP ${res.status}`;
    logger.error(`${method} ${path} failed: ${code} - ${detail}`);
    if (code === 'authentication_malformed' || code === 'invalid_token') {
      logger.error(
        `Paddle rejected the API key (${describeApiKey(key)}). Use a Billing API key from Developer Tools > Authentication (pdl_live_apikey_… / pdl_sdbx_apikey_…), not a client token or webhook secret.`,
      );
    }
    throw paddleHttpError(code, detail);
  }

  return json?.data as T;
}

function paddleHttpError(code: string | number, detail: string) {
  const paddleCode = String(code);
  const error = new BadGatewayException({
    code: 'PADDLE_ERROR',
    paddleCode,
    message: 'The payment provider rejected the request. Please try again.',
  });
  (error as BadGatewayException & { paddleCode: string }).paddleCode = paddleCode;
  (error as BadGatewayException & { paddleDetail: string }).paddleDetail = detail;
  return error;
}

export function paddleErrorCode(error: unknown): string | undefined {
  if (error && typeof error === 'object' && 'paddleCode' in error) {
    const code = (error as { paddleCode?: unknown }).paddleCode;
    if (code !== undefined && code !== null) return String(code);
  }
  if (error instanceof BadGatewayException) {
    const body = error.getResponse();
    if (body && typeof body === 'object' && 'paddleCode' in body) {
      return String((body as { paddleCode: unknown }).paddleCode);
    }
  }
  return undefined;
}

export function isPaddleNotFound(error: unknown): boolean {
  const code = paddleErrorCode(error);
  return code === 'not_found' || code === '404';
}

/** GET that returns null when the entity is missing in this Paddle environment. */
export async function paddleGet<T = any>(path: string): Promise<T | null> {
  try {
    return await paddleRequest<T>('GET', path);
  } catch (error) {
    if (isPaddleNotFound(error)) return null;
    throw error;
  }
}

let sdk: { key: string; env: string; client: Paddle } | undefined;

/**
 * The official Paddle SDK, configured from env vars (API key + environment).
 * Server-side only. Re-created if the key or environment changes.
 */
export function paddleSdk(): Paddle {
  const key = paddleApiKey();
  if (!key) {
    throw new ServiceUnavailableException({
      code: 'BILLING_NOT_CONFIGURED',
      message: 'Billing is not available yet.',
    });
  }
  const env = paddleEnv();
  if (!sdk || sdk.key !== key || sdk.env !== env) {
    sdk = {
      key,
      env,
      client: new Paddle(key, {
        environment:
          env === 'production' ? Environment.production : Environment.sandbox,
      }),
    };
  }
  return sdk.client;
}
