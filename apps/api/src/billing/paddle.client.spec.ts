import {
  paddleApiKey,
  paddleEnv,
  paddleEnvValue,
  paddleRequest,
} from './paddle.client';

describe('paddleApiKey', () => {
  const saved = { ...process.env };
  afterEach(() => {
    process.env = { ...saved };
  });

  it('strips quotes, Bearer prefix, CR and spaces', () => {
    process.env.PADDLE_API_KEY = ' "Bearer pdl_live_apikey_x" \r\n';
    expect(paddleApiKey()).toBe('pdl_live_apikey_x');
  });
});

describe('paddleRequest', () => {
  const saved = { ...process.env };
  const fetchMock = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();
    process.env.PADDLE_ENV = 'sandbox';
    process.env.PADDLE_API_KEY = 'pdl_sdbx_apikey_x';
    global.fetch = fetchMock as typeof fetch;
  });

  afterEach(() => {
    process.env = { ...saved };
  });

  it('sends a lowercase bearer header and no Content-Type on GET', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ data: [] }),
    });

    await paddleRequest('GET', '/customers?email=a%40b.com');

    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.Authorization).toBe('bearer pdl_sdbx_apikey_x');
    expect(init.headers['Content-Type']).toBeUndefined();
    expect(init.body).toBeUndefined();
  });

  it('tags a missing entity as not_found', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ error: { code: 'not_found', detail: 'gone' } }),
    });
    await expect(
      paddleRequest('GET', '/customers/ctm_x'),
    ).rejects.toMatchObject({
      paddleCode: 'not_found',
    });
  });
});

describe('paddleEnvValue suffixes', () => {
  const saved = { ...process.env };
  afterEach(() => {
    process.env = { ...saved };
  });

  it('reads _SANDBOX when PADDLE_ENV is sandbox/test/dev', () => {
    process.env.PADDLE_ENV = 'test';
    process.env.PADDLE_API_KEY = 'pdl_live_apikey_fallback';
    process.env.PADDLE_API_KEY_SANDBOX = 'pdl_sdbx_apikey_x';
    process.env.PADDLE_API_KEY_LIVE = 'pdl_live_apikey_x';
    expect(paddleEnv()).toBe('sandbox');
    expect(paddleApiKey()).toBe('pdl_sdbx_apikey_x');
  });

  it('reads _LIVE when PADDLE_ENV is production/live', () => {
    process.env.PADDLE_ENV = 'live';
    process.env.PADDLE_CLIENT_TOKEN_SANDBOX = 'test_sandbox';
    process.env.PADDLE_CLIENT_TOKEN_LIVE = 'live_prod';
    expect(paddleEnv()).toBe('production');
    expect(paddleEnvValue('PADDLE_CLIENT_TOKEN')).toBe('live_prod');
  });

  it('falls back to unsuffixed names', () => {
    process.env.PADDLE_ENV = 'sandbox';
    delete process.env.PADDLE_API_KEY_SANDBOX;
    process.env.PADDLE_API_KEY = 'pdl_sdbx_apikey_plain';
    expect(paddleApiKey()).toBe('pdl_sdbx_apikey_plain');
  });
});
