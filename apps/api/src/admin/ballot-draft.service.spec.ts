import {
  HttpException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { BallotDraftService, DAILY_LIMIT } from './ballot-draft.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

describe('BallotDraftService', () => {
  const audit = { record: jest.fn(), countSince: jest.fn() };
  const service = new BallotDraftService(audit as never);
  const claude = jest.spyOn(global, 'fetch');
  const log = jest.spyOn(Logger.prototype, 'error');
  const env = { ...process.env };

  const draft = {
    questions: [
      { title: 'Cameras at the entrance?', answers: ['Yes', 'No'] },
      { title: 'Which company?', answers: ['Clean Co', 'Shine Plus'] },
    ],
    days: 7,
  };
  const answer = (text: string | null, stop = 'end_turn') =>
    claude.mockImplementation(() =>
      Promise.resolve(
        Response.json({
          id: 'msg_1',
          type: 'message',
          role: 'assistant',
          model: 'claude-opus-5-5',
          content: text === null ? [] : [{ type: 'text', text }],
          stop_reason: stop,
          usage: { input_tokens: 1, output_tokens: 1 },
        }),
      ),
    );
  const ask = () => service.draft('Cameras, one week', 'c1', 'u1');
  const sent = () =>
    JSON.parse(claude.mock.calls[0][1]?.body as string) as {
      messages: unknown;
      output_config: {
        format: {
          schema: { required: string[]; properties: { days: object } };
        };
      };
    };

  beforeEach(() => {
    jest.resetAllMocks();
    log.mockImplementation();
    process.env.ANTHROPIC_API_KEY = 'key-1';
    audit.countSince.mockResolvedValue(1);
    answer(JSON.stringify(draft));
  });

  afterAll(() => {
    process.env = env;
    claude.mockRestore();
    log.mockRestore();
  });

  it('gives back the questions, answers and length', async () => {
    await expect(ask()).resolves.toEqual(draft);
  });

  it('sends the description and nothing about who asked or where', async () => {
    await ask();
    expect(sent().messages).toEqual([
      { role: 'user', content: 'Cameras, one week' },
    ]);
    const all = JSON.stringify(sent());
    expect(all).not.toContain('"u1"');
    expect(all).not.toContain('"c1"');
  });

  it('asks for the form only: questions with answers, and a length it has', async () => {
    await ask();
    const { schema } = sent().output_config.format;
    expect(schema.required).toEqual(['questions', 'days']);
    expect(JSON.stringify(schema.properties.days)).toContain('[1,3,7,14]');
  });

  it('counts the draft before asking, without its text', async () => {
    await ask();
    expect(audit.record).toHaveBeenCalledWith({
      communityId: 'c1',
      actorId: 'u1',
      action: 'ballot.drafted',
    });
    expect(audit.record.mock.invocationCallOrder[0]).toBeLessThan(
      audit.countSince.mock.invocationCallOrder[0],
    );
  });

  it('allows the last draft of the day and refuses the next, unpaid', async () => {
    audit.countSince.mockResolvedValue(DAILY_LIMIT);
    await expect(ask()).resolves.toEqual(draft);
    claude.mockClear();

    audit.countSince.mockResolvedValue(DAILY_LIMIT + 1);
    const refused = await ask().catch((e: HttpException) => e);
    expect((refused as HttpException).getStatus()).toBe(429);
    expect((refused as HttpException).getResponse()).toMatchObject({
      code: 'AI_DRAFT_LIMIT',
    });
    expect(claude).not.toHaveBeenCalled();
  });

  it('is unavailable without a key, and does not count it', async () => {
    delete process.env.ANTHROPIC_API_KEY;
    await expect(ask()).rejects.toThrow(ServiceUnavailableException);
    expect(audit.record).not.toHaveBeenCalled();
    expect(claude).not.toHaveBeenCalled();
  });

  it('treats a declined request as nothing to vote on', async () => {
    answer(null, 'refusal');
    await expect(ask()).resolves.toEqual({ questions: [], days: null });
  });

  it.each([
    ['cut off', '{"questions":[{"title":"Cam', 'max_tokens'],
    ['a wrong shape', '{"questions":"none","days":2}', 'end_turn'],
  ])('is unavailable when the answer is %s', async (_, text, stop) => {
    answer(text, stop);
    await expect(ask()).rejects.toThrow(ServiceUnavailableException);
  });

  it('logs a failure by status only, never the description', async () => {
    claude.mockImplementation(() =>
      Promise.resolve(
        Response.json(
          { type: 'error', error: { message: 'bad: Cameras, one week' } },
          { status: 400 },
        ),
      ),
    );
    await expect(ask()).rejects.toThrow(ServiceUnavailableException);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('400'));
    expect(JSON.stringify(log.mock.calls)).not.toContain('Cameras');
  });
});
