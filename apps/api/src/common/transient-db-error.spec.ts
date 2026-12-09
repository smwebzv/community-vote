import { isTransientDbError } from './transient-db-error';

describe('isTransientDbError', () => {
  it('treats DNS lookup failures as transient', () => {
    expect(
      isTransientDbError({
        code: 'EAI_AGAIN',
        message: 'getaddrinfo EAI_AGAIN aws-1-us-east-1.pooler.supabase.com',
      }),
    ).toBe(true);
  });

  it('leaves application errors alone', () => {
    expect(isTransientDbError(new Error('Election not found'))).toBe(false);
  });
});
