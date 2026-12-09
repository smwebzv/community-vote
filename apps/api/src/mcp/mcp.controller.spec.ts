import { ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { AdminService } from '../admin/admin.service';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { SupabaseService } from '../supabase/supabase.service';
import { VoteService } from '../vote/vote.service';
import { McpController } from './mcp.controller';
import { OAuthConsentController } from './oauth-consent.controller';

jest.mock('../../generated/prisma/client', () => ({
  PrismaClient: class PrismaClient {},
}));

/** An unsigned JWT: Supabase (mocked) is what accepts or refuses it. */
function token(claims: Record<string, unknown>) {
  const part = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${part({ alg: 'none' })}.${part(claims)}.sig`;
}
const inAnHour = Math.floor(Date.now() / 1000) + 3600;
const claudeToken = token({ sub: 'u1', exp: inAnHour, client_id: 'claude' });
const siteToken = token({ sub: 'u1', exp: inAnHour });

/** The JSON-RPC answer, whether it came as plain JSON or as one SSE event. */
function rpcResult(text: string) {
  const data = text.match(/^data: (.*)$/m)?.[1] ?? text;
  return JSON.parse(data) as {
    result: { content: { text: string }[]; isError?: boolean };
  };
}

describe('Claude connector (/mcp and the consent routes)', () => {
  const getUser = jest.fn();
  const findUnique = jest.fn();
  const findMany = jest.fn();
  const memberFindMany = jest.fn();
  const memberFindFirst = jest.fn();
  const addElection = jest.fn();
  const submitVote = jest.fn();
  const fetchSpy = jest.spyOn(global, 'fetch');
  let app: NestExpressApplication;

  beforeAll(async () => {
    process.env.SUPABASE_URL = 'https://project.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'anon-key';
    const supabase = { getAdminClient: () => ({ auth: { getUser } }) };
    const moduleRef = await Test.createTestingModule({
      controllers: [McpController, OAuthConsentController],
      providers: [
        { provide: SupabaseService, useValue: supabase },
        {
          provide: PrismaService,
          useValue: {
            user: { findUnique },
            election: { findMany },
            communityMembers: {
              findMany: memberFindMany,
              findFirst: memberFindFirst,
            },
          },
        },
        { provide: AdminService, useValue: { addElection } },
        { provide: VoteService, useValue: { submitVote } },
      ],
    }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    // As in main.ts.
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalGuards(
      new SupabaseAuthGuard(app.get(Reflector), supabase as never),
    );
    await app.init();
  });

  afterAll(async () => {
    fetchSpy.mockRestore();
    await app.close();
  });

  beforeEach(() => {
    getUser.mockReset();
    findUnique.mockReset();
    for (const mock of [
      findMany,
      memberFindMany,
      memberFindFirst,
      addElection,
      submitVote,
    ]) {
      mock.mockReset();
    }
    fetchSpy.mockReset();
    getUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
  });

  /** Calls one tool with Claude's token and gives back its result. */
  async function callTool(name: string, args: Record<string, unknown> = {}) {
    const res = await request(app.getHttpServer())
      .post('/mcp')
      .set('Authorization', `Bearer ${claudeToken}`)
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name, arguments: args },
      })
      .expect(200);
    return rpcResult(res.text).result;
  }

  it('says that Supabase issues the tokens for /mcp', async () => {
    const res = await request(app.getHttpServer())
      .get('/.well-known/oauth-protected-resource/mcp')
      .expect(200);
    const body = res.body as {
      resource: string;
      authorization_servers: string[];
    };
    expect(body.authorization_servers).toEqual([
      'https://project.supabase.co/auth/v1',
    ]);
    expect(body.resource).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/mcp$/);
  });

  it('answers /mcp without a token with 401 and where to log in', async () => {
    const res = await request(app.getHttpServer())
      .post('/mcp')
      .send({})
      .expect(401);
    expect(res.headers['www-authenticate']).toContain(
      '/.well-known/oauth-protected-resource/mcp',
    );
  });

  it('answers /mcp with a token Supabase refuses with 401', async () => {
    getUser.mockResolvedValue({
      data: { user: null },
      error: new Error('bad'),
    });
    await request(app.getHttpServer())
      .post('/mcp')
      .set('Authorization', `Bearer ${claudeToken}`)
      .send({})
      .expect(401);
  });

  it('whoami gives the name and email of the token owner', async () => {
    findUnique.mockResolvedValue({ name: 'Ana', email: 'ana@example.com' });
    const res = await request(app.getHttpServer())
      .post('/mcp')
      .set('Authorization', `Bearer ${claudeToken}`)
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'whoami', arguments: {} },
      })
      .expect(200);
    const answer = rpcResult(res.text);
    expect(answer.result.content[0].text).toBe(
      JSON.stringify({ name: 'Ana', email: 'ana@example.com' }),
    );
    expect(findUnique).toHaveBeenCalledWith({
      where: { id: 'u1' },
      select: { name: true, email: true },
    });
  });

  it('list_votes gives the votes of approved memberships, and only whether the user voted', async () => {
    findMany.mockResolvedValue([
      {
        id: 'e1',
        title: 'New roof',
        status: 'LIVE',
        startDate: new Date('2026-12-01T08:00:00Z'),
        endDate: new Date('2026-12-10T18:00:00Z'),
        communityId: 'c1',
        community: { title: 'Main St 5' },
        questions: [
          {
            id: 'q1',
            title: 'New roof?',
            candidates: [
              { id: 'k1', name: 'Yes' },
              { id: 'k2', name: 'No' },
            ],
          },
        ],
        voteReceipts: [{ id: 'r1' }],
      },
      {
        id: 'e2',
        title: 'Intercom',
        status: 'DRAFT',
        startDate: null,
        endDate: null,
        communityId: 'c1',
        community: { title: 'Main St 5' },
        questions: [],
        voteReceipts: [],
      },
    ]);
    const result = await callTool('list_votes');
    expect(JSON.parse(result.content[0].text)).toEqual([
      {
        id: 'e1',
        title: 'New roof',
        status: 'LIVE',
        startDate: '2026-12-01T08:00:00.000Z',
        endDate: '2026-12-10T18:00:00.000Z',
        communityId: 'c1',
        community: 'Main St 5',
        questions: [
          {
            id: 'q1',
            title: 'New roof?',
            candidates: [
              { id: 'k1', name: 'Yes' },
              { id: 'k2', name: 'No' },
            ],
          },
        ],
        hasVoted: true,
      },
      {
        id: 'e2',
        title: 'Intercom',
        status: 'DRAFT',
        startDate: null,
        endDate: null,
        communityId: 'c1',
        community: 'Main St 5',
        questions: [],
        hasVoted: false,
      },
    ]);
    const [query] = findMany.mock.calls[0] as [
      { where: unknown; select: Record<string, unknown> },
    ];
    expect(query.where).toEqual({
      community: {
        members: { some: { memberId: 'u1', memberStatus: 'APPROVED' } },
      },
    });
    expect(query.select.voteReceipts).toEqual({
      where: { voterId: 'u1' },
      select: { id: true },
    });
    expect(query.select).not.toHaveProperty('votes');
  });

  it('lists every tool, with input schemas and the annotations the directory asks for', async () => {
    const res = await request(app.getHttpServer())
      .post('/mcp')
      .set('Authorization', `Bearer ${claudeToken}`)
      .set('Accept', 'application/json, text/event-stream')
      .send({ jsonrpc: '2.0', id: 1, method: 'tools/list' })
      .expect(200);
    const data = res.text.match(/^data: (.*)$/m)?.[1] ?? res.text;
    const { result } = JSON.parse(data) as {
      result: {
        tools: {
          name: string;
          inputSchema: { type: string };
          annotations?: {
            title?: string;
            readOnlyHint?: boolean;
            destructiveHint?: boolean;
          };
        }[];
      };
    };
    expect(result.tools.map((tool) => tool.name)).toEqual([
      'whoami',
      'list_communities',
      'list_votes',
      'create_vote',
      'cast_vote',
    ]);
    const writes = ['create_vote', 'cast_vote'];
    for (const tool of result.tools) {
      expect(tool.inputSchema.type).toBe('object');
      expect(tool.annotations?.title).toBeTruthy();
      // A title and the applicable hint: read-only, or a write that says so.
      if (writes.includes(tool.name)) {
        expect(tool.annotations).toMatchObject({
          readOnlyHint: false,
          destructiveHint: true,
        });
      } else {
        expect(tool.annotations?.readOnlyHint).toBe(true);
      }
    }
  });

  it('list_communities gives approved memberships and whether the user is admin', async () => {
    memberFindMany.mockResolvedValue([
      { memberRole: 'ADMIN', community: { id: 'c1', title: 'Main St 5' } },
      { memberRole: 'VOTER', community: { id: 'c2', title: 'Park Ave 2' } },
    ]);
    const result = await callTool('list_communities');
    expect(JSON.parse(result.content[0].text)).toEqual([
      { id: 'c1', title: 'Main St 5', isAdmin: true },
      { id: 'c2', title: 'Park Ave 2', isAdmin: false },
    ]);
    expect(memberFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { memberId: 'u1', memberStatus: 'APPROVED' },
      }),
    );
  });

  describe('create_vote', () => {
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString();
    const nextWeek = new Date(Date.now() + 7 * 86_400_000).toISOString();
    const vote = {
      communityId: 'c1',
      title: 'New roof',
      startDate: tomorrow,
      endDate: nextWeek,
      questions: [{ title: 'New roof?', options: ['Yes', 'No'] }],
    };

    it('creates the vote through the same service as the site', async () => {
      memberFindFirst.mockResolvedValue({ id: 'm1' });
      addElection.mockResolvedValue({
        id: 'e1',
        title: 'New roof',
        status: 'DRAFT',
      });
      const result = await callTool('create_vote', vote);
      expect(result.isError).toBeFalsy();
      expect(JSON.parse(result.content[0].text)).toMatchObject({
        id: 'e1',
        status: 'DRAFT',
      });
      expect(memberFindFirst).toHaveBeenCalledWith({
        where: {
          memberId: 'u1',
          communityId: 'c1',
          memberRole: 'ADMIN',
          memberStatus: 'APPROVED',
        },
      });
      expect(addElection).toHaveBeenCalledWith(
        {
          title: 'New roof',
          startDate: new Date(tomorrow),
          endDate: new Date(nextWeek),
          questions: [
            {
              title: 'New roof?',
              candidates: [{ name: 'Yes' }, { name: 'No' }],
            },
          ],
        },
        'c1',
        'u1',
      );
    });

    it('refuses a user who is not an admin of the community', async () => {
      memberFindFirst.mockResolvedValue(null);
      const result = await callTool('create_vote', vote);
      expect(result.isError).toBe(true);
      expect(addElection).not.toHaveBeenCalled();
    });

    it('refuses a start that is not in the future', async () => {
      memberFindFirst.mockResolvedValue({ id: 'm1' });
      const result = await callTool('create_vote', {
        ...vote,
        startDate: new Date(Date.now() - 60_000).toISOString(),
      });
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toMatch(/future/);
      expect(addElection).not.toHaveBeenCalled();
    });
  });

  describe('cast_vote', () => {
    const ballot = {
      electionId: 'e1',
      communityId: 'c1',
      answers: [{ questionId: 'q1', candidateId: 'k1' }],
    };

    it('casts the ballot through the same service as the site', async () => {
      submitVote.mockResolvedValue({ recorded: true });
      const result = await callTool('cast_vote', ballot);
      expect(result.isError).toBeFalsy();
      expect(submitVote).toHaveBeenCalledWith(ballot, 'u1');
    });

    it("passes on the service's refusal, such as a second ballot", async () => {
      submitVote.mockRejectedValue(new Error('You have already voted'));
      const result = await callTool('cast_vote', ballot);
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('You have already voted');
    });
  });

  it("refuses Claude's token on the rest of the API", async () => {
    await request(app.getHttpServer())
      .get('/oauth/authorizations/abc')
      .set('Authorization', `Bearer ${claudeToken}`)
      .expect(401);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('passes the consent page request on to Supabase with the user token', async () => {
    fetchSpy.mockResolvedValue(
      Response.json({ authorization_id: 'abc', client: { name: 'Claude' } }),
    );
    const res = await request(app.getHttpServer())
      .get('/oauth/authorizations/abc')
      .set('Authorization', `Bearer ${siteToken}`)
      .expect(200);
    expect((res.body as { client: { name: string } }).client.name).toBe(
      'Claude',
    );
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(
      'https://project.supabase.co/auth/v1/oauth/authorizations/abc',
    );
    expect(init.method).toBe('GET');
    expect(init.headers).toMatchObject({
      apikey: 'anon-key',
      Authorization: `Bearer ${siteToken}`,
    });
  });

  it('sends the decision and hands back where to go next', async () => {
    fetchSpy.mockResolvedValue(
      Response.json({ redirect_url: 'https://claude.ai/callback?code=x' }),
    );
    const res = await request(app.getHttpServer())
      .post('/oauth/authorizations/abc/consent')
      .set('Authorization', `Bearer ${siteToken}`)
      .send({ action: 'approve' })
      .expect(200);
    expect((res.body as { redirect_url: string }).redirect_url).toBe(
      'https://claude.ai/callback?code=x',
    );
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(
      'https://project.supabase.co/auth/v1/oauth/authorizations/abc/consent',
    );
    expect(init.body).toBe(JSON.stringify({ action: 'approve' }));
  });

  it('refuses a decision other than approve or deny', async () => {
    await request(app.getHttpServer())
      .post('/oauth/authorizations/abc/consent')
      .set('Authorization', `Bearer ${siteToken}`)
      .send({ action: 'maybe' })
      .expect(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('keeps anything but a plain id out of the Supabase URL', async () => {
    await request(app.getHttpServer())
      .get('/oauth/authorizations/a.b')
      .set('Authorization', `Bearer ${siteToken}`)
      .expect(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('turns an unknown or expired request at Supabase into 400', async () => {
    fetchSpy.mockResolvedValue(
      Response.json({ msg: 'not found' }, { status: 404 }),
    );
    await request(app.getHttpServer())
      .get('/oauth/authorizations/abc')
      .set('Authorization', `Bearer ${siteToken}`)
      .expect(400);
  });
});
