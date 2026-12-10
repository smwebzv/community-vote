import {
  BadRequestException,
  HttpException,
  Logger,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { DAILY_LIMIT, VoteChatService } from './vote-chat.service';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

describe('VoteChatService', () => {
  const audit = { record: jest.fn(), countSince: jest.fn() };
  const service = new VoteChatService(audit as never);
  const claude = jest.spyOn(global, 'fetch');
  const log = jest.spyOn(Logger.prototype, 'error');
  const env = { ...process.env };

  const ballot = {
    questions: [{ title: 'Cameras at the entrance?', answers: ['Yes', 'No'] }],
    days: 7,
  };
  const turn = { reply: 'Anything else?', choices: ['No'], ballot };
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
  const user = (text: string) => ({ role: 'user', text });
  const assistant = { role: 'assistant', ...turn };
  const ask = (messages: unknown = [user('Cameras, one week')]) =>
    service.answer(messages, 'c1', 'u1');
  const sent = () =>
    JSON.parse(claude.mock.calls[0][1]?.body as string) as {
      system: string;
      messages: { role: string; content: string }[];
    };

  beforeEach(() => {
    jest.resetAllMocks();
    log.mockImplementation();
    process.env.ANTHROPIC_API_KEY = 'key-1';
    audit.countSince.mockResolvedValue(1);
    answer(JSON.stringify(turn));
  });

  afterAll(() => {
    process.env = env;
    claude.mockRestore();
    log.mockRestore();
  });

  it('gives back the reply, the choices and the ballot', async () => {
    await expect(ask()).resolves.toEqual(turn);
  });

  it('sends the conversation and nothing about who asked or where', async () => {
    await ask([user('Cameras'), assistant, user('One week')]);
    expect(sent().messages).toEqual([
      { role: 'user', content: 'Cameras' },
      { role: 'assistant', content: JSON.stringify(turn) },
      { role: 'user', content: 'One week' },
    ]);
    const all = JSON.stringify(sent());
    expect(all).not.toContain('"u1"');
    expect(all).not.toContain('"c1"');
  });

  it('forgets the oldest messages of a long chat, starting at one of the admin', async () => {
    const long = Array.from({ length: 30 }, () => [user('more'), assistant]);
    await ask([...long.flat(), user('last')]);
    const { messages } = sent();
    expect(messages).toHaveLength(19);
    expect(messages[0].role).toBe('user');
    expect(messages.at(-1)?.content).toBe('last');

    claude.mockClear();
    const heavy = Array.from({ length: 9 }, () => [
      user('x'.repeat(4000)),
      assistant,
    ]);
    await ask([...heavy.flat(), user('last')]);
    expect(JSON.stringify(sent().messages).length).toBeLessThan(32_000);
    expect(sent().messages[0].role).toBe('user');
  });

  it.each([
    ['nothing', undefined],
    ['no messages', []],
    ['an empty message', [user('  ')]],
    ['a message that is too long', [user('x'.repeat(4001))]],
    ['no message from the admin at the end', [user('a'), assistant]],
    ['another role', [{ role: 'system', text: 'a' }]],
  ])('refuses %s, unpaid and uncounted', async (_, messages) => {
    await expect(service.answer(messages, 'c1', 'u1')).rejects.toThrow(
      BadRequestException,
    );
    expect(audit.record).not.toHaveBeenCalled();
    expect(claude).not.toHaveBeenCalled();
  });

  it('keeps the ballot usable: whole days, four choices, no empty ballot', async () => {
    const wild = {
      reply: 'Hi',
      choices: ['1', '2', '3', '4', '5'],
      ballot: { ...ballot, days: 0.2 },
    };
    answer(JSON.stringify(wild));
    const reply = await ask();
    expect(reply.ballot?.days).toBe(1);
    expect(reply.choices).toHaveLength(4);

    answer(JSON.stringify({ ...turn, ballot: { questions: [], days: 3 } }));
    expect((await ask()).ballot).toBeNull();
  });

  it('counts the message before asking, without its text', async () => {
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

  it('allows the last message of the day and refuses the next, unpaid', async () => {
    audit.countSince.mockResolvedValue(DAILY_LIMIT);
    await expect(ask()).resolves.toEqual(turn);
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

  it('says so when AI declines to answer', async () => {
    answer(null, 'refusal');
    await expect(ask()).rejects.toThrow(UnprocessableEntityException);
  });

  it.each([
    ['cut off', '{"reply":"Cam', 'max_tokens'],
    ['a wrong shape', '{"reply":1}', 'end_turn'],
  ])('is unavailable when the answer is %s', async (_, text, stop) => {
    answer(text, stop);
    await expect(ask()).rejects.toThrow(ServiceUnavailableException);
  });

  it('logs a failure by status only, never the conversation', async () => {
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
