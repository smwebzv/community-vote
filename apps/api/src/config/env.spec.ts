import { validateEnv } from './env';

const valid = {
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_ANON_KEY: 'anon',
  SUPABASE_SERVICE_ROLE_KEY: 'service',
};

describe('validateEnv', () => {
  it('accepts the minimum and fills in defaults', () => {
    const env = validateEnv(valid);
    expect(env.PORT).toBe(3001);
    expect(env.CORS_ORIGIN).toBe('http://localhost:3000');
  });

  it('coerces PORT to a number', () => {
    expect(validateEnv({ ...valid, PORT: '8080' }).PORT).toBe(8080);
  });

  it('turns empty optional values into undefined', () => {
    const env = validateEnv({ ...valid, RESEND_API_KEY: '   ' });
    expect(env.RESEND_API_KEY).toBeUndefined();
  });

  it('keeps variables it does not know about (the Paddle ones)', () => {
    const env = validateEnv({ ...valid, PADDLE_API_KEY_SANDBOX: 'k' });
    expect(env.PADDLE_API_KEY_SANDBOX).toBe('k');
  });

  it('lists every missing required value in one error', () => {
    expect(() => validateEnv({})).toThrow(/DATABASE_URL[\s\S]*SUPABASE_URL/);
  });

  it('rejects a SUPABASE_URL that is not a URL', () => {
    expect(() => validateEnv({ ...valid, SUPABASE_URL: 'nope' })).toThrow(
      /SUPABASE_URL must be a URL/,
    );
  });
});
