"use client";

import {
  useActionState,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import type { BallotDraft } from "@community-vote/shared";
import { ChevronDown, Plus } from "lucide-react";
import {
  addElection,
  type AddElectionState,
} from "@/app/actions/election/add/actions";
import { Button } from "@/components/ui";
import {
  FIELD,
  FIELD_HINT,
  FIELD_LABEL,
  SEGMENTS,
  TEXT_ACTION,
  segment,
} from "@/components/admin/panel";
import { BallotAiBox } from "@/components/admin/ballot-ai-box";
import { BallotTextEditor } from "@/components/admin/ballot-text-editor";
import {
  BallotModeSwitch,
  collectDetails,
  optionsWithDetails,
  rowsFromOptions,
  type BallotMode,
  type DetailsByName,
} from "@/components/admin/ballot-mode";
import { ElectionSchedule } from "@/components/admin/election-schedule";
import { OptionEditor, QuestionCard } from "@/components/admin/ballot-fields";
import { PlanLimitModal } from "@/components/admin/plan-limit-modal";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";
import {
  ballotToText,
  draftToText,
  parseBallotText,
} from "@/lib/ballot-text";

type CandidateRow = {
  id: string;
  name: string;
  shortBio: string;
  whyElectMe: string;
};

type QuestionDraft = {
  id: string;
  title: string;
  rows: CandidateRow[];
};

function emptyQuestion(): QuestionDraft {
  return {
    id: crypto.randomUUID(),
    title: "",
    rows: [emptyRow(), emptyRow()],
  };
}

function emptyRow(): CandidateRow {
  return {
    id: crypto.randomUUID(),
    name: "",
    shortBio: "",
    whyElectMe: "",
  };
}

const initialState: AddElectionState = {};

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const QUICK_LENGTHS = [
  { key: "day1" as const, ms: DAY },
  { key: "days3" as const, ms: 3 * DAY },
  { key: "week1" as const, ms: 7 * DAY },
  { key: "weeks2" as const, ms: 14 * DAY },
];

type Props = {
  communityId: string;
  onSuccess?: () => void;
};

export default function AddNewElection({ communityId, onSuccess }: Props) {
  const { t } = useI18n();
  const ui = t.ui;
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    addElection,
    initialState,
  );
  const [rows, setRows] = useState<CandidateRow[]>(() => {
    const a = emptyRow();
    const b = emptyRow();
    return [a, b];
  });
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [moreQuestions, setMoreQuestions] = useState<QuestionDraft[]>([]);
  // Off by default: an answer is just its name. Turning this on shows a
  // description and a reason for each answer.
  const [showDetails, setShowDetails] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  // Each refused save opens the plan dialog once; closing it remembers which.
  const [limitClosedFor, setLimitClosedFor] = useState<AddElectionState | null>(
    null,
  );
  // The simple form is the default: the ballot and how long voting stays open.
  // Scheduling for later and a description sit behind a toggle.
  const [advanced, setAdvanced] = useState(false);
  const [duration, setDuration] = useState(3 * DAY);
  // "text": the whole ballot typed as plain text (the default, easiest for
  // most people). "fields": one input per answer, with option details.
  const [mode, setMode] = useState<BallotMode>("text");
  const [ballotText, setBallotText] = useState("");
  // While AI writes, the ballot is locked. `replaced` is what it wrote over.
  const [drafting, setDrafting] = useState(false);
  const [replaced, setReplaced] = useState<{
    text: string;
    duration: number;
  } | null>(null);
  const [keptDetails, setKeptDetails] = useState<DetailsByName>(
    () => new Map(),
  );
  const compact = !showDetails;
  const candidatesFieldId = useId();
  const isText = mode === "text";
  const words = useMemo(
    () => ({ yes: ui.yesWord, no: ui.noWord }),
    [ui.yesWord, ui.noWord],
  );
  const parsed = useMemo(
    () => parseBallotText(ballotText, words),
    [ballotText, words],
  );

  const formRef = useRef<HTMLFormElement>(null);
  const limitOpen =
    Boolean(state.upgrade) && !isPending && limitClosedFor !== state;

  useEffect(() => {
    if (state.message) {
      router.refresh();
      const a = emptyRow();
      const b = emptyRow();
      setRows([a, b]);
      setMoreQuestions([]);
      setShowDetails(false);
      setAdvanced(false);
      setDuration(3 * DAY);
      setTitle("");
      setDescription("");
      setMode("text");
      setBallotText("");
      setReplaced(null);
      setKeptDetails(new Map());
      setExpandedId(a.id);
      onSuccess?.();
    }
  }, [state.message, router, onSuccess]);

  const updateRow = (
    id: string,
    field: keyof Omit<CandidateRow, "id">,
    value: string,
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const addRow = () => {
    const row = emptyRow();
    setRows((prev) => [...prev, row]);
    setExpandedId(row.id);
  };

  const removeRow = (id: string) => {
    setRows((prev) => {
      if (prev.length <= 2) return prev;
      const next = prev.filter((row) => row.id !== id);
      if (expandedId === id) {
        setExpandedId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const toggleRow = (id: string) => {
    setExpandedId((current) => (current === id ? null : id));
  };

  const named = (list: CandidateRow[]) =>
    list
      .map(({ name, shortBio, whyElectMe }) => ({
        name: name.trim(),
        shortBio: shortBio.trim(),
        whyElectMe: whyElectMe.trim(),
      }))
      .filter((c) => c.name.length > 0);

  const fromText = (options: string[]) =>
    optionsWithDetails(options, keptDetails);

  // As in the form, the first question is also the election's name.
  const electionTitle = isText ? (parsed.questions[0]?.title ?? "") : title;
  const candidatesPayload = isText
    ? fromText(parsed.questions[0]?.options ?? [])
    : named(rows);
  const questionsPayload = isText
    ? parsed.questions.map((question, index) => ({
        title: index === 0 ? "" : question.title,
        candidates: fromText(question.options),
      }))
    : [
        { title: "", candidates: candidatesPayload },
        ...moreQuestions.map((question) => ({
          title: question.title.trim(),
          candidates: named(question.rows),
        })),
      ];

  const toRows = (options: string[]) => rowsFromOptions(options, keptDetails);

  /** Text -> form: what was typed becomes the inputs, nothing is retyped. */
  const switchToFields = () => {
    const [first, ...rest] = parsed.questions;
    setTitle(first?.title ?? "");
    setRows(toRows(first?.options ?? []));
    setMoreQuestions(
      rest.map((question) => ({
        id: crypto.randomUUID(),
        title: question.title,
        rows: toRows(question.options),
      })),
    );
    if (keptDetails.size) setShowDetails(true);
    setExpandedId(null);
    setMode("fields");
  };

  /** Form -> text. Option details are kept aside and come back later. */
  const switchToText = () => {
    const all = [{ title, rows }, ...moreQuestions];
    setKeptDetails(collectDetails(all.flatMap((question) => question.rows)));
    setBallotText(
      ballotToText(
        all.map((question) => ({
          title: question.title,
          options: named(question.rows).map((option) => option.name),
        })),
        words,
      ),
    );
    setMode("text");
  };

  const applyDraft = (draft: BallotDraft) => {
    setReplaced(ballotText.trim() ? { text: ballotText, duration } : null);
    setBallotText(draftToText(draft.questions, words));
    if (draft.days) setDuration(draft.days * DAY);
  };

  const useYesNo = () => {
    const yes = emptyRow();
    const no = emptyRow();
    yes.name = ui.yesWord;
    no.name = ui.noWord;
    setRows([yes, no]);
  };

  return (
    <form ref={formRef} action={formAction} className="flex min-w-0 flex-col">
      <input type="hidden" name="communityId" value={communityId} />
      <input
        type="hidden"
        id={candidatesFieldId}
        name="candidates"
        value={JSON.stringify(candidatesPayload)}
        readOnly
      />
      <input
        type="hidden"
        name="questions"
        value={JSON.stringify(questionsPayload)}
        readOnly
      />

      <div className="min-w-0 space-y-6 px-5 py-5 sm:px-6">
        <BallotModeSwitch
          mode={mode}
          disabled={drafting}
          onText={switchToText}
          onFields={switchToFields}
        />

        {isText ? (
          <fieldset disabled={drafting} className="min-w-0 space-y-6">
            <input type="hidden" name="title" value={electionTitle} readOnly />
            <BallotAiBox
              communityId={communityId}
              pending={drafting}
              onPending={setDrafting}
              onDraft={applyDraft}
              onUndo={
                replaced
                  ? () => {
                      setBallotText(replaced.text);
                      setDuration(replaced.duration);
                      setReplaced(null);
                    }
                  : undefined
              }
            />
            <BallotTextEditor
              value={ballotText}
              onChange={setBallotText}
              parsed={parsed}
              error={state.errors?.title?.[0]}
            />
          </fieldset>
        ) : (
          <section className="space-y-3">
            {/* Every question is the same card, in order, before any setting. */}
            <QuestionCard
              heading={moreQuestions.length ? fill(ui.questionN, { n: 1 }) : ui.questionLabel}
            >
              <label className="block">
                <span className={FIELD_HINT}>{ui.questionHint}</span>
                <input
                  className={`${FIELD} mt-2`}
                  placeholder={ui.questionExample}
                  name="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  aria-label={ui.questionLabel}
                />
                {state.errors?.title?.[0] ? (
                  <span className="mt-1 block text-sm text-red-600">
                    {state.errors.title[0]}
                  </span>
                ) : null}
              </label>

              <div>
                <p className={FIELD_LABEL}>{ui.answerOptions}</p>
                <p className={FIELD_HINT}>{ui.answerOptionsHint}</p>
                <div className="mt-2.5 space-y-2">
                  {rows.map((row, index) => (
                    <OptionEditor
                      key={row.id}
                      row={row}
                      index={index}
                      open={expandedId === row.id}
                      onToggle={() => toggleRow(row.id)}
                      onChange={(field, value) => updateRow(row.id, field, value)}
                      onRemove={() => removeRow(row.id)}
                      canRemove={rows.length > 2}
                      hideExtra={compact}
                    />
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  <button type="button" className={TEXT_ACTION} onClick={addRow}>
                    <Plus aria-hidden className="h-4 w-4" />
                    {ui.addCandidate}
                  </button>
                  <button type="button" className={TEXT_ACTION} onClick={useYesNo}>
                    {ui.yesNoQuick}
                  </button>
                </div>
              </div>
            </QuestionCard>

            {moreQuestions.map((question, questionIndex) => (
              <QuestionCard
                key={question.id}
                heading={fill(ui.questionN, { n: questionIndex + 2 })}
                action={
                  <button
                    type="button"
                    onClick={() =>
                      setMoreQuestions((prev) =>
                        prev.filter((item) => item.id !== question.id),
                      )
                    }
                    className="rounded-lg px-2 py-1 text-[13px] font-semibold text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  >
                    {ui.removeQuestion}
                  </button>
                }
              >
                <input
                  className={FIELD}
                  placeholder={ui.questionDeciding}
                  aria-label={fill(ui.questionN, { n: questionIndex + 2 })}
                  value={question.title}
                  onChange={(e) =>
                    setMoreQuestions((prev) =>
                      prev.map((item) =>
                        item.id === question.id
                          ? { ...item, title: e.target.value }
                          : item,
                      ),
                    )
                  }
                />
                <div>
                  <div className="space-y-2">
                    {question.rows.map((row, index) => (
                      <OptionEditor
                        key={row.id}
                        row={row}
                        index={index}
                        open={expandedId === row.id}
                        onToggle={() => toggleRow(row.id)}
                        onChange={(field, value) =>
                          setMoreQuestions((prev) =>
                            prev.map((item) =>
                              item.id === question.id
                                ? {
                                    ...item,
                                    rows: item.rows.map((option) =>
                                      option.id === row.id
                                        ? { ...option, [field]: value }
                                        : option,
                                    ),
                                  }
                                : item,
                            ),
                          )
                        }
                        onRemove={() =>
                          setMoreQuestions((prev) =>
                            prev.map((item) =>
                              item.id === question.id
                                ? {
                                    ...item,
                                    rows:
                                      item.rows.length <= 2
                                        ? item.rows
                                        : item.rows.filter(
                                            (option) => option.id !== row.id,
                                          ),
                                  }
                                : item,
                            ),
                          )
                        }
                        canRemove={question.rows.length > 2}
                        hideExtra={compact}
                      />
                    ))}
                  </div>
                  <div className="mt-2">
                    <button
                      type="button"
                      className={TEXT_ACTION}
                      onClick={() => {
                        const row = emptyRow();
                        setExpandedId(row.id);
                        setMoreQuestions((prev) =>
                          prev.map((item) =>
                            item.id === question.id
                              ? { ...item, rows: [...item.rows, row] }
                              : item,
                          ),
                        );
                      }}
                    >
                      <Plus aria-hidden className="h-4 w-4" />
                      {ui.addCandidate}
                    </button>
                  </div>
                </div>
              </QuestionCard>
            ))}

            <button
              type="button"
              onClick={() => setMoreQuestions((prev) => [...prev, emptyQuestion()])}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-semibold text-slate-600 transition-colors hover:border-slate-400 hover:bg-white hover:text-ink"
            >
              <Plus aria-hidden className="h-4 w-4" />
              {ui.addQuestion}
            </button>

            {state.errors?.candidates?.[0] ? (
              <span className="block text-sm text-red-600">
                {state.errors.candidates[0]}
              </span>
            ) : null}

            {/* Applies to every answer above, so it comes after all of them. */}
            <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-sm text-ink">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[var(--color-accent)]"
                checked={showDetails}
                onChange={(e) => setShowDetails(e.target.checked)}
              />
              <span className="leading-snug">
                {ui.optionDetails}
                <span className={FIELD_HINT}>{ui.optionDetailsHint}</span>
              </span>
            </label>
          </section>
        )}

        {!advanced ? (
          <>
            {/* Simple mode: the server counts the length from when it saves. */}
            <input type="hidden" name="startMode" value="now" readOnly />
            <input type="hidden" name="duration" value={duration} readOnly />
            <fieldset>
              <legend className={`${FIELD_LABEL} mb-2`}>{ui.votingLength}</legend>
              <div className={SEGMENTS}>
                {QUICK_LENGTHS.map((l) => (
                  <button
                    key={l.key}
                    type="button"
                    aria-pressed={duration === l.ms}
                    onClick={() => setDuration(l.ms)}
                    className={segment(duration === l.ms)}
                  >
                    {ui[l.key]}
                  </button>
                ))}
              </div>
              {state.errors?.endDate?.[0] ? (
                <span className="mt-1 block text-sm text-red-600">
                  {state.errors.endDate[0]}
                </span>
              ) : null}
              <p className={`${FIELD_HINT} mt-2`}>{ui.opensOnSave}</p>
            </fieldset>
          </>
        ) : null}

        <div className="overflow-hidden rounded-xl border border-slate-200">
          <button
            type="button"
            aria-expanded={advanced}
            onClick={() => setAdvanced((value) => !value)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50"
          >
            <span>
              <span className="block text-sm font-semibold text-ink">
                {advanced ? ui.fewerSettings : ui.moreSettings}
              </span>
              {!advanced ? (
                <span className="block text-[13px] text-slate-500">
                  {ui.moreSettingsHintText}
                </span>
              ) : null}
            </span>
            <ChevronDown
              aria-hidden
              className={`h-4 w-4 shrink-0 text-slate-400 transition ${
                advanced ? "rotate-180" : ""
              }`}
            />
          </button>

          {advanced ? (
            <div className="space-y-5 border-t border-slate-100 px-4 py-4">
              <ElectionSchedule
                startError={state.errors?.startDate?.[0]}
                endError={state.errors?.endDate?.[0]}
              />

              <label className="block">
                <span className={`${FIELD_LABEL} mb-2`}>{ui.descOptional}</span>
                <textarea
                  className={FIELD}
                  placeholder={ui.electionDescPh}
                  name="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
                {state.errors?.description?.[0] ? (
                  <span className="mt-1 block text-sm text-red-600">
                    {state.errors.description[0]}
                  </span>
                ) : null}
              </label>
            </div>
          ) : null}
        </div>

        {state.errors?.message ? (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {state.errors.message}
          </p>
        ) : null}

        {state.message ? (
          <p className="text-sm font-semibold text-emerald-700">{state.message}</p>
        ) : null}
      </div>

      <div className="sticky bottom-0 shrink-0 border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
        <Button
          className="w-full cursor-pointer"
          type="submit"
          disabled={isPending || drafting}
        >
          {isPending ? ui.saving : ui.saveElection}
        </Button>
      </div>

      <PlanLimitModal
        open={limitOpen}
        onClose={() => setLimitClosedFor(state)}
        limit={state.limit}
        plan={state.plan}
        activeElections={state.activeElections}
        onPaid={() => {
          // Paid once: save again, which uses the pass up for this vote.
          setLimitClosedFor(state);
          formRef.current?.requestSubmit();
        }}
      />
    </form>
  );
}
