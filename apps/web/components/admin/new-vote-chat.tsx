"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { ArrowUp, PenLine, Sparkles } from "lucide-react";
import type { ChatBallot, VoteChatMessage } from "@community-vote/shared";
import type { AddElectionState } from "@/app/actions/election/add/actions";
import { askVoteChat } from "@/app/actions/election/chat/actions";
import { Button } from "@/components/ui";
import { PlanLimitModal } from "@/components/admin/plan-limit-modal";
import { FIELD, TEXT_ACTION } from "@/components/admin/panel";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";

const DAY = 24 * 3_600_000;

type Props = {
  communityId: string;
  /** Kept by the dialog, so closing it doesn't lose the conversation. */
  messages: VoteChatMessage[];
  onMessages: (messages: VoteChatMessage[]) => void;
  /** On to the form, with the ballot written so far. */
  onByHand: (ballot: ChatBallot | null) => void;
  /** Creates the vote; `saved` is how the last try ended. */
  save: (formData: FormData) => void;
  saved: AddElectionState;
  saving: boolean;
};

/**
 * Setting up a vote by chatting with AI: the admin writes or taps a choice,
 * AI answers with the ballot so far. Only the button under the ballot creates
 * the vote, the same way the form does.
 */
export function NewVoteChat({
  communityId,
  messages,
  onMessages,
  onByHand,
  save,
  saved,
  saving,
}: Props) {
  const { t } = useI18n();
  const ui = t.ui;
  const [text, setText] = useState("");
  // What was just asked, shown while AI writes.
  const [asked, setAsked] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  // A refused save is shown until the chat goes on or its dialog is closed.
  const [seen, setSeen] = useState(saved);
  const refused = saved === seen || saving ? null : saved;
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const newestRef = useRef<HTMLParagraphElement>(null);

  const busy = asked !== null || saving;
  const last = messages.at(-1);
  const answer = last?.role === "assistant" ? last : null;
  const choices = answer
    ? answer.choices
    : [ui.aiStartYesNo, ui.aiStartOptions, ui.aiStartPerson, ui.aiStartDate];

  // The newest message goes to the top, so the answer to it can be read from
  // its first line.
  useEffect(() => {
    newestRef.current?.scrollIntoView({ block: "start" });
  }, [messages.length, asked]);

  const send = async (message: string) => {
    const trimmed = message.trim();
    if (!trimmed || busy) return;
    setError(undefined);
    setSeen(saved);
    setText("");
    setAsked(trimmed);
    inputRef.current?.focus();
    const next: VoteChatMessage[] = [
      ...messages,
      { role: "user", text: trimmed },
    ];
    const result = await askVoteChat(communityId, next).catch(() => ({
      reply: undefined,
      error: ui.aiFailed,
    }));
    if (result.reply) {
      onMessages([...next, { role: "assistant", ...result.reply }]);
    } else {
      // Nothing is lost: the message goes back to be sent again.
      setText(trimmed);
      setError(result.error);
    }
    setAsked(null);
  };

  const newest = asked === null ? messages.length - 2 : -1;

  return (
    <div className="flex min-h-[min(36rem,72dvh)] min-w-0 flex-col">
      <div
        role="log"
        aria-live="polite"
        className="flex-1 space-y-5 px-5 py-5 sm:px-6"
      >
        <AiMessage>{ui.aiHello}</AiMessage>
        {messages.map((message, index) =>
          message.role === "user" ? (
            <UserMessage
              key={index}
              ref={index === newest ? newestRef : undefined}
            >
              {message.text}
            </UserMessage>
          ) : (
            <AiMessage key={index}>{message.reply}</AiMessage>
          ),
        )}

        {asked !== null ? (
          <>
            <UserMessage ref={newestRef}>{asked}</UserMessage>
            <AiMessage>
              <span className="text-slate-500 motion-safe:animate-pulse">
                {ui.aiWriting}
              </span>
            </AiMessage>
          </>
        ) : (
          <div className="space-y-4 sm:pl-11">
            {choices.length ? (
              <ul className="flex flex-wrap gap-2">
                {choices.map((choice) => (
                  <li key={choice}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => send(choice)}
                      className="rounded-full border border-accent/35 bg-white px-4 py-2 text-left text-sm font-semibold text-accent transition-colors hover:border-accent hover:bg-accent/[0.05]"
                    >
                      {choice}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {answer?.ballot ? (
              <BallotCard
                communityId={communityId}
                ballot={answer.ballot}
                formRef={formRef}
                save={save}
                saving={saving}
                errors={refused?.errors}
                onByHand={() => onByHand(answer.ballot)}
              />
            ) : null}
          </div>
        )}
      </div>

      <div className="sticky bottom-0 border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
        {error ? (
          <p role="alert" className="mb-3 text-sm text-red-600">
            {error}
          </p>
        ) : null}
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing)
                return;
              e.preventDefault();
              void send(text);
            }}
            aria-label={ui.aiPlaceholder}
            placeholder={ui.aiPlaceholder}
            rows={1}
            className={`${FIELD} max-h-40 resize-none !text-base [field-sizing:content]`}
          />
          <Button
            type="button"
            aria-label={ui.aiSend}
            disabled={busy || !text.trim()}
            onClick={() => send(text)}
            className="shrink-0 !p-3"
          >
            <ArrowUp aria-hidden className="h-5 w-5" />
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="min-w-0 flex-1 basis-64 text-[13px] leading-relaxed text-slate-500">
            {ui.aiPrivacy}
          </p>
          {answer?.ballot ? null : (
            <button
              type="button"
              className={`${TEXT_ACTION} -mx-2`}
              onClick={() => onByHand(null)}
            >
              {ui.aiByHand}
            </button>
          )}
        </div>
      </div>

      <PlanLimitModal
        open={Boolean(refused?.upgrade)}
        onClose={() => setSeen(saved)}
        limit={saved.limit}
        plan={saved.plan}
        activeElections={saved.activeElections}
        onPaid={() => {
          // Paid once: save again, which uses the pass up for this vote.
          setSeen(saved);
          formRef.current?.requestSubmit();
        }}
      />
    </div>
  );
}

function AiMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-cream"
      >
        <Sparkles className="h-4 w-4" />
      </span>
      <p className="min-w-0 whitespace-pre-line break-words pt-1 text-base leading-relaxed text-ink">
        <span className="sr-only">CommunityVoteAI: </span>
        {children}
      </p>
    </div>
  );
}

function UserMessage({
  children,
  ref,
}: {
  children: ReactNode;
  ref?: Ref<HTMLParagraphElement>;
}) {
  return (
    <p
      ref={ref}
      className="ml-auto w-fit max-w-[85%] scroll-mt-36 sm:scroll-mt-28 whitespace-pre-line break-words rounded-2xl rounded-br-md bg-slate-100 px-4 py-2.5 text-base leading-relaxed text-ink"
    >
      {children}
    </p>
  );
}

/** The ballot as members will get it, with the button that creates the vote. */
function BallotCard({
  communityId,
  ballot: { questions, days },
  formRef,
  save,
  saving,
  errors,
  onByHand,
}: {
  communityId: string;
  ballot: ChatBallot;
  formRef: RefObject<HTMLFormElement | null>;
  save: (formData: FormData) => void;
  saving: boolean;
  errors: AddElectionState["errors"];
  onByHand: () => void;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  const error =
    errors?.message ??
    errors?.candidates?.[0] ??
    errors?.title?.[0] ??
    errors?.endDate?.[0];

  // As in the form, the first question is also the election's name.
  const payload = questions.map(({ title, answers }, index) => ({
    title: index === 0 ? "" : title,
    candidates: answers.map((name) => ({ name })),
  }));

  return (
    <section
      aria-label={ui.previewHeading}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
    >
      <div className="p-4 sm:p-5">
        <p className="eyebrow mb-3">{ui.previewHeading}</p>
        <ol className="space-y-5">
          {questions.map((question, index) => (
            <li key={index} className="min-w-0">
              <p className="break-words text-base font-semibold leading-snug text-slate-950">
                {questions.length > 1 ? `${index + 1}. ` : ""}
                {question.title}
              </p>
              <ul className="mt-2 space-y-1.5">
                {question.answers.map((name, i) => (
                  <li
                    key={i}
                    className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
                  >
                    <span
                      aria-hidden
                      className="h-4 w-4 shrink-0 rounded-full border-2 border-slate-300"
                    />
                    <span className="min-w-0 break-words">{name}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>

      <form
        ref={formRef}
        action={save}
        className="border-t border-slate-200 bg-white p-4 sm:p-5"
      >
        <input type="hidden" name="communityId" value={communityId} />
        <input type="hidden" name="title" value={questions[0].title} />
        <input
          type="hidden"
          name="questions"
          value={JSON.stringify(payload)}
        />
        <input type="hidden" name="startMode" value="now" />
        <input type="hidden" name="duration" value={days * DAY} />
        <p className="text-sm leading-relaxed text-slate-600">
          <strong className="font-semibold text-ink">
            {fill(ui.aiOpenFor, {
              length: `${days} ${days === 1 ? ui.dayWord : ui.daysWord}`,
            })}
          </strong>{" "}
          {ui.aiOnCreate}
        </p>
        {error ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-red-700">
            {error}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <Button type="submit" disabled={saving}>
            {saving ? ui.saving : ui.aiCreate}
          </Button>
          <button
            type="button"
            disabled={saving}
            className={TEXT_ACTION}
            onClick={onByHand}
          >
            <PenLine aria-hidden className="h-4 w-4" />
            {ui.aiEdit}
          </button>
        </div>
      </form>
    </section>
  );
}
