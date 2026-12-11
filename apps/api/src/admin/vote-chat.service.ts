/**
 * HOW IT WORKS
 * Setting up a vote by chatting with AI (Claude, through Anthropic's API).
 * The admin says what people should decide; every answer carries a short
 * reply, a few choices to tap and the whole ballot as it stands. Nothing is
 * created here: the admin does that with the button under the ballot, which
 * saves it like any other vote.
 * - Nothing is stored: the site sends the conversation along each time.
 * - Only the conversation goes to Anthropic: no names, members or votes.
 * - Each admin gets DAILY_LIMIT messages in 24 hours, counted in the audit
 *   log (that AI was asked, never what). Every message costs money.
 * - Without ANTHROPIC_API_KEY the chat says AI isn't answering, and the form
 *   works without it.
 */
import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { ApiErrorCode, VoteChatReply } from '@community-vote/shared';
import { z } from 'zod';
import { AuditService } from 'src/audit/audit.service';

export const DAILY_LIMIT = 50;
const DAY = 24 * 60 * 60 * 1000;

// What is sent along of a long conversation. The latest answer holds the
// whole ballot, so forgetting the oldest messages loses nothing on it.
const MAX_MESSAGES = 19;
const MAX_CHARS = 30_000;

const replySchema = z.object({
  reply: z.string(),
  choices: z.array(z.string()),
  ballot: z
    .object({
      questions: z.array(
        z.object({ title: z.string(), answers: z.array(z.string()) }),
      ),
      days: z.number(),
    })
    .nullable(),
});

const historySchema = z
  .array(
    z.discriminatedUnion('role', [
      z.object({
        role: z.literal('user'),
        // The site checks the same length before it asks.
        text: z.string().trim().min(1).max(4000),
      }),
      replySchema.extend({ role: z.literal('assistant') }),
    ]),
  )
  .refine((messages) => messages.at(-1)?.role === 'user');

const system = (today: string) =>
  `You are CommunityVoteAI, the AI that helps an admin set up a vote on Community Vote, a site where buildings, clubs and teams hold secret votes. You talk with the admin in a chat. The site shows your ballot in the chat, with a button under it that creates the vote.

reply is what you say:
- Use the language the admin writes in, in the same regional variety (Serbian, not Croatian, for someone who writes Serbian). One or two short, plain sentences, without lists, markdown or emoji. The admin sees the ballot, so don't repeat it in words.
- Draft early. As soon as you know one thing people should decide, return a ballot with it, and then ask for the one thing that would improve it most.
- When the ballot is complete, say that they can check it and create the vote with the button under it.

choices are up to four short answers the admin can tap instead of typing, worded as the admin would say them and in their language. Give them whenever you ask something that has likely answers, or when there is an obvious next step such as another length or another question. Leave them empty when only the admin knows the answer, such as names. Creating the vote is never a choice, because only the button does that.

ballot is the whole ballot as it stands now, also the parts that didn't change. It is null while there is nothing to vote on.
- Write it in that language too, unless they ask for another one.
- Make one question for each decision. Word it neutrally, so it doesn't push members towards an answer, and end it with a question mark.
- Give each question at least two answers. Use the names, prices and dates exactly as the admin wrote them, and never make up any. Until they name the things to choose between, use numbered placeholders such as "Company 1" and "Company 2", and ask for the names.
- When the decision is whether to do something, the answers are the words for yes and no in that language.
- Don't number the questions or the answers. Members pick one answer for each question.
- days is how long voting stays open, in whole days from the moment the admin creates the vote. Use 3 until they say. When they give an end date, count the days from today.

You can't create the vote, make it start later, end it at an exact hour, invite members, or look up members, votes or results. For a later start or an exact hour, tell them to use the edit link under the ballot.

Stay with setting up this vote. When the admin asks for something else, say in one sentence what you can help with. Only if they ask which AI you are, say that you run on Claude, made by Anthropic.

Today is ${today}.`;

@Injectable()
export class VoteChatService {
  private readonly logger = new Logger(VoteChatService.name);

  constructor(private readonly audit: AuditService) {}

  async answer(
    messages: unknown,
    communityId: string,
    adminId: string,
  ): Promise<VoteChatReply> {
    const parsed = historySchema.safeParse(messages);
    if (!parsed.success) throw new BadRequestException('Invalid conversation');
    const history = parsed.data.map((message) =>
      message.role === 'user'
        ? { role: message.role, content: message.text }
        : {
            role: message.role,
            // As the model wrote it, so it sees its own earlier answers.
            content: JSON.stringify({
              reply: message.reply,
              choices: message.choices,
              ballot: message.ballot,
            }),
          },
    );
    const tooLong = () =>
      history.length > MAX_MESSAGES ||
      history.reduce((sum, { content }) => sum + content.length, 0) > MAX_CHARS;
    while (tooLong() || history[0].role !== 'user') history.shift();

    const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
    if (!apiKey) {
      throw new ServiceUnavailableException('The AI chat is not configured');
    }
    await this.count(communityId, adminId);

    const client = new Anthropic({ apiKey, timeout: 40_000, maxRetries: 1 });
    try {
      const message = await client.beta.messages.parse({
        model: 'claude-opus-5-5',
        // Thinking counts towards this too. Also the most one answer can cost.
        max_tokens: 8000,
        system: system(
          new Date().toLocaleDateString('en-GB', { dateStyle: 'full' }),
        ),
        messages: history,
        output_config: {
          effort: 'low',
          format: betaZodOutputFormat(replySchema),
        },
        // A request the safety filter declines is tried on another model.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      });
      const answer = message.parsed_output;
      if (message.stop_reason === 'refusal' || !answer) {
        throw new UnprocessableEntityException('AI declined to answer');
      }
      const { ballot } = answer;
      return {
        reply: answer.reply,
        choices: answer.choices.slice(0, 4),
        ballot: ballot?.questions.length
          ? {
              questions: ballot.questions,
              days: Math.min(Math.max(Math.round(ballot.days), 1), 365),
            }
          : null,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      // Name and status only: the message itself can quote the conversation.
      const status =
        error instanceof Anthropic.APIError ? String(error.status) : '';
      this.logger.error(`AI chat failed: ${(error as Error).name} ${status}`);
      throw new ServiceUnavailableException('The AI chat is unavailable');
    }
  }

  private async count(communityId: string, adminId: string) {
    // Written down before counting, so many requests sent at once cannot all
    // slip in under the limit.
    await this.audit.record({
      communityId,
      actorId: adminId,
      action: 'ballot.drafted',
    });
    const used = await this.audit.countSince(
      adminId,
      'ballot.drafted',
      new Date(Date.now() - DAY),
    );
    if (used > DAILY_LIMIT) {
      throw new HttpException(
        {
          code: 'AI_DRAFT_LIMIT' satisfies ApiErrorCode,
          message: `You can send ${DAILY_LIMIT} messages to AI a day`,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }
}
