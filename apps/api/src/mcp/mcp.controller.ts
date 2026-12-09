/**
 * HOW IT WORKS
 * The Claude connector (claude.ai, Claude Code) talks to us here.
 * - POST /mcp without a valid token answers 401, pointing at
 *   /.well-known/oauth-protected-resource/mcp.
 * - That document says our Supabase project issues the tokens (Supabase's
 *   OAuth 2.1 server). Claude registers itself there, Supabase sends the user
 *   to the site's /oauth/consent page, and Claude comes back with a token.
 * - With a valid token every request gets a fresh MCP server (stateless),
 *   whose tools act as that user: whoami, list_communities, list_votes,
 *   create_vote and cast_vote. The last two call the same services as the
 *   site, so the same rules hold (admins only, plan limits, one ballot each).
 * Votes are secret: no tool may ever say how anyone voted.
 */
import { All, Controller, Get, Req, Res } from '@nestjs/common';
import { Readable } from 'node:stream';
import type { ReadableStream as NodeReadableStream } from 'node:stream/web';
import type {
  Request as ExpressRequest,
  Response as ExpressResponse,
} from 'express';
import {
  bearerAuthChallengeResponse,
  createMcpHandler,
  getOAuthProtectedResourceMetadataUrl,
  McpServer,
  OAuthError,
  OAuthErrorCode,
  verifyBearerToken,
  type AuthInfo,
} from '@modelcontextprotocol/server';
import { z } from 'zod';
import { VoterRole, VoterStatus } from 'generated/prisma/enums';
import { AdminService } from 'src/admin/admin.service';
import { Public } from 'src/common/decorators/public.decorator';
import { PrismaService } from 'src/prisma/prisma.service';
import { VoteService } from 'src/vote/vote.service';
import { SupabaseService } from 'src/supabase/supabase.service';
import { isTransientAuthError } from 'src/supabase/auth-errors';
import { jwtClaims } from 'src/supabase/jwt-claims';

// Public for the global guard, which refuses OAuth tokens: /mcp checks its
// token below.
@Public()
@Controller()
export class McpController {
  private readonly handler = createMcpHandler(({ authInfo }) =>
    this.server(String(authInfo?.extra?.userId)),
  );

  constructor(
    private readonly supabase: SupabaseService,
    private readonly prisma: PrismaService,
    private readonly admin: AdminService,
    private readonly vote: VoteService,
  ) {}

  /** RFC 9728: who issues tokens for /mcp. */
  @Get([
    '.well-known/oauth-protected-resource',
    '.well-known/oauth-protected-resource/mcp',
  ])
  metadata(@Req() req: ExpressRequest) {
    return {
      resource: mcpUrl(req),
      authorization_servers: [`${process.env.SUPABASE_URL}/auth/v1`],
      bearer_methods_supported: ['header'],
      resource_name: 'Community Vote',
    };
  }

  @All('mcp')
  async mcp(@Req() req: ExpressRequest, @Res() res: ExpressResponse) {
    const resourceMetadataUrl = getOAuthProtectedResourceMetadataUrl(
      new URL(mcpUrl(req)),
    );
    let authInfo: AuthInfo;
    try {
      authInfo = await verifyBearerToken(req.headers.authorization, {
        verifier: { verifyAccessToken: (token) => this.verify(token) },
        resourceMetadataUrl,
      });
    } catch (error) {
      return send(
        res,
        bearerAuthChallengeResponse(error, { resourceMetadataUrl }),
      );
    }
    send(
      res,
      await this.handler.fetch(toWebRequest(req), {
        authInfo,
        parsedBody: req.body,
      }),
    );
  }

  /** Supabase checks the token, as the global guard does for the site. */
  private async verify(token: string): Promise<AuthInfo> {
    const { data, error } = await this.supabase
      .getAdminClient()
      .auth.getUser(token);
    if (isTransientAuthError(error)) {
      throw new OAuthError(
        OAuthErrorCode.ServerError,
        'Auth service unavailable',
      );
    }
    if (error || !data.user) {
      throw new OAuthError(
        OAuthErrorCode.InvalidToken,
        'Invalid or expired token',
      );
    }
    const claims = jwtClaims(token);
    return {
      token,
      clientId: claims.client_id ?? 'community-vote',
      scopes: [],
      expiresAt: claims.exp,
      extra: { userId: data.user.id },
    };
  }

  private server(userId: string) {
    const server = new McpServer({ name: 'community-vote', version: '0.0.1' });

    server.registerTool(
      'whoami',
      {
        description:
          'Shows which Community Vote account this connection uses: the name and email.',
        annotations: { title: 'Who am I', readOnlyHint: true },
      },
      async () => {
        const user = await this.prisma.user.findUnique({
          where: { id: userId },
          select: { name: true, email: true },
        });
        if (!user) {
          return {
            content: [
              {
                type: 'text',
                text: 'This account has no Community Vote profile.',
              },
            ],
            isError: true,
          };
        }
        return { content: [{ type: 'text', text: JSON.stringify(user) }] };
      },
    );

    server.registerTool(
      'list_communities',
      {
        description:
          'Lists the communities this account is an approved member of: id, title, and whether this account is an admin there (only admins can create votes).',
        annotations: { title: 'List my communities', readOnlyHint: true },
      },
      async () => {
        const memberships = await this.prisma.communityMembers.findMany({
          where: { memberId: userId, memberStatus: VoterStatus.APPROVED },
          select: {
            memberRole: true,
            community: { select: { id: true, title: true } },
          },
        });
        const communities = memberships.map(({ memberRole, community }) => ({
          ...community,
          isAdmin: memberRole === VoterRole.ADMIN,
        }));
        return {
          content: [{ type: 'text', text: JSON.stringify(communities) }],
        };
      },
    );

    server.registerTool(
      'list_votes',
      {
        description:
          'Lists the votes in every community this account is an approved member of: id, title, community and communityId, status (DRAFT = upcoming, LIVE = open, CLOSED = ended), start and end dates, the questions with their candidates (the options), and whether this account has voted (never what it chose).',
        annotations: { title: 'List votes', readOnlyHint: true },
      },
      async () => {
        const elections = await this.prisma.election.findMany({
          // Approved members only, as on the site.
          where: {
            community: {
              members: {
                some: { memberId: userId, memberStatus: VoterStatus.APPROVED },
              },
            },
          },
          select: {
            id: true,
            title: true,
            status: true,
            startDate: true,
            endDate: true,
            communityId: true,
            community: { select: { title: true } },
            // The ballot only: ids and names, never a tally.
            questions: {
              orderBy: { displayOrder: 'asc' },
              select: {
                id: true,
                title: true,
                candidates: {
                  orderBy: { displayOrder: 'asc' },
                  select: { id: true, name: true },
                },
              },
            },
            // A receipt says only that this user voted, never what for.
            voteReceipts: { where: { voterId: userId }, select: { id: true } },
          },
          orderBy: { startDate: 'desc' },
        });
        const votes = elections.map(
          ({ community, voteReceipts, ...election }) => ({
            ...election,
            community: community?.title ?? null,
            hasVoted: voteReceipts.length > 0,
          }),
        );
        return { content: [{ type: 'text', text: JSON.stringify(votes) }] };
      },
    );

    server.registerTool(
      'create_vote',
      {
        description:
          'Creates a vote in a community this account is an admin of (communityId from list_communities). It must start in the future, so it stays upcoming and can still be edited on the site; members are emailed when it opens. Before calling, ask the user for anything missing, show them the whole vote (community, title, description, questions and options, start and end) and wait for a clear yes.',
        // The directory asks for destructiveHint on every tool that writes.
        annotations: {
          title: 'Create a vote',
          readOnlyHint: false,
          destructiveHint: true,
        },
        inputSchema: z.object({
          communityId: z.string().min(1),
          title: z.string().trim().min(1),
          description: z.string().optional(),
          startDate: z.iso
            .datetime({ offset: true })
            .describe('ISO 8601 with a time zone, in the future'),
          endDate: z.iso
            .datetime({ offset: true })
            .describe('ISO 8601 with a time zone, after the start'),
          questions: z
            .array(
              z.object({
                title: z.string().trim().min(1),
                options: z.array(z.string().trim().min(1)).min(2),
              }),
            )
            .min(1),
        }),
      },
      async ({ communityId, startDate, endDate, questions, ...rest }) => {
        // The same rule as RolesGuard on the site's admin routes.
        const admin = await this.prisma.communityMembers.findFirst({
          where: {
            memberId: userId,
            communityId,
            memberRole: VoterRole.ADMIN,
            memberStatus: VoterStatus.APPROVED,
          },
        });
        if (!admin) {
          throw new Error('Only an admin of this community can create votes.');
        }
        // A vote that has started opens at once and emails every member.
        if (new Date(startDate) <= new Date()) {
          throw new Error('The start must be in the future.');
        }
        const election = await this.admin.addElection(
          {
            ...rest,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            questions: questions.map(({ title, options }) => ({
              title,
              candidates: options.map((name) => ({ name })),
            })),
          },
          communityId,
          userId,
        );
        const { id, title, status } = election;
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ id, title, status, startDate, endDate }),
            },
          ],
        };
      },
    );

    server.registerTool(
      'cast_vote',
      {
        description:
          "Casts this account's ballot in an open (LIVE) vote: one candidate per question, ids from list_votes. A ballot is final. Before calling, show the user their choices and wait for a clear yes.",
        annotations: {
          title: 'Cast my vote',
          readOnlyHint: false,
          destructiveHint: true,
        },
        inputSchema: z.object({
          electionId: z.string().min(1),
          communityId: z.string().min(1),
          answers: z
            .array(
              z.object({
                questionId: z.string().min(1),
                candidateId: z.string().min(1),
              }),
            )
            .min(1),
        }),
      },
      async (ballot) => {
        // The same checks as the site: approved member, open vote, one ballot.
        await this.vote.submitVote(ballot, userId);
        return {
          content: [{ type: 'text', text: 'Your vote has been recorded.' }],
        };
      },
    );

    return server;
  }
}

/** The public URL of /mcp. Behind Caddy, `trust proxy` gives the real https. */
function mcpUrl(req: ExpressRequest) {
  return `${req.protocol}://${req.get('host')}/mcp`;
}

/** The SDK speaks web Request/Response. Express has read the body already. */
function toWebRequest(req: ExpressRequest): Request {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    for (const one of [value ?? []].flat()) headers.append(name, one);
  }
  // The body goes in separately, as parsedBody.
  headers.delete('content-length');
  return new Request(mcpUrl(req), { method: req.method, headers });
}

function send(res: ExpressResponse, response: Response) {
  res.status(response.status);
  response.headers.forEach((value, name) => res.setHeader(name, value));
  if (!response.body) {
    res.end();
    return;
  }
  Readable.fromWeb(response.body as NodeReadableStream).pipe(res);
}
