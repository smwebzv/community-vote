import { z } from 'zod';

const optional = z
  .string()
  .optional()
  .transform((value) => (value?.trim() ? value.trim() : undefined));

/**
 * Everything the API reads from the environment. The app refuses to start when
 * a required value is missing, instead of failing on the first request that
 * happens to need it.
 */
export const envSchema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  APP_URL: optional,

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  SUPABASE_URL: z.string().url('SUPABASE_URL must be a URL'),
  SUPABASE_ANON_KEY: z.string().min(1, 'SUPABASE_ANON_KEY is required'),
  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .min(1, 'SUPABASE_SERVICE_ROLE_KEY is required'),

  // Mail: Resend when RESEND_API_KEY is set, otherwise SMTP.
  RESEND_API_KEY: optional,
  MAIL_FROM: optional,
  MAIL_REPLY_TO: optional,
  MAIL_HOST: optional,
  MAIL_PORT: optional,
  MAIL_USER: optional,
  MAIL_PASS: optional,
  ADMIN_NOTIFY_EMAIL: optional,

  // Billing is optional: while the secrets are empty the webhook answers 503.
  PADDLE_ENV: optional,

  // AI drafts in the new-vote form; without it the form says unavailable.
  ANTHROPIC_API_KEY: optional,

  // Error reporting is optional too.
  SENTRY_DSN: optional,
});

export type Env = z.infer<typeof envSchema>;

/** Used by ConfigModule: throws one readable error listing every problem. */
export function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${problems}`);
  }
  // Keep every original variable (the Paddle ones are read by name at runtime).
  return { ...config, ...result.data };
}
