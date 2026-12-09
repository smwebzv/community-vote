"use client";

import { useActionState, useMemo, useRef, useState } from "react";
import { Plus } from "lucide-react";

import {
  updateElection,
  type UpdateElectionState,
} from "@/app/actions/election/edit/action";

import { Button } from "@/components/ui";
import {
  AdminPanel,
  FIELD,
  FIELD_HINT,
  FIELD_LABEL,
  TEXT_ACTION,
} from "@/components/admin/panel";
import { OptionEditor, QuestionCard } from "@/components/admin/ballot-fields";
import { ElectionSchedule } from "@/components/admin/election-schedule";
import { PlanLimitModal } from "@/components/admin/plan-limit-modal";
import { BallotTextEditor } from "@/components/admin/ballot-text-editor";
import {
  BallotModeSwitch,
  collectDetails,
  optionsWithDetails,
  rowsFromOptions,
  type BallotMode,
  type DetailsByName,
} from "@/components/admin/ballot-mode";
import type { Candidate, Election } from "@/lib/types";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";
import { ballotToText, parseBallotText } from "@/lib/ballot-text";

type CandidateRow = {
  id: string;
  name: string;
  shortBio: string;
  whyElectMe: string;
};

type Props = {
  election: Election;
  communityId: string;
};

function mapCandidates(candidates: Candidate[]): CandidateRow[] {
  return (candidates || []).map((c) => ({
    id: c.id ?? crypto.randomUUID(),
    name: c.name ?? "",
    shortBio: c.shortBio ?? "",
    whyElectMe: c.whyElectMe ?? "",
  }));
}

const initialState: UpdateElectionState = {};

export default function EditElection({ election, communityId }: Props) {
  const { t } = useI18n();
  const ui = t.ui;
  const [state, formAction, isPending] = useActionState(
    updateElection,
    initialState,
  );

  const firstQuestion = election.questions?.[0];
  const [rows, setRows] = useState<CandidateRow[]>(
    mapCandidates(firstQuestion?.candidates ?? election.candidates),
  );
  const [moreQuestions, setMoreQuestions] = useState<
    { id: string; title: string; rows: CandidateRow[] }[]
  >(() =>
    (election.questions ?? []).slice(1).map((question) => ({
      id: question.id ?? crypto.randomUUID(),
      title: question.title ?? "",
      rows: mapCandidates(question.candidates),
    })),
  );
  // Starts on when any answer already has a description, so nothing that was
  // saved earlier is ever hidden from the person editing.
  const [savedDetails] = useState(() =>
    collectDetails([
      ...mapCandidates(firstQuestion?.candidates ?? election.candidates),
      ...(election.questions ?? [])
        .slice(1)
        .flatMap((question: { candidates?: Candidate[] }) =>
          mapCandidates(question.candidates ?? []),
        ),
    ]),
  );
  const [showDetails, setShowDetails] = useState(savedDetails.size > 0);
  const hideExtra = !showDetails;
  const [title, setTitle] = useState(election.title ?? "");

  const words = useMemo(
    () => ({ yes: ui.yesWord, no: ui.noWord }),
    [ui.yesWord, ui.noWord],
  );
  // Text is the default, as when creating; a ballot with answer descriptions
  // opens field by field, where those are visible.
  const [mode, setMode] = useState<BallotMode>(
    savedDetails.size ? "fields" : "text",
  );
  const [keptDetails, setKeptDetails] = useState<DetailsByName>(savedDetails);
  const [ballotText, setBallotText] = useState(() =>
    ballotToText(
      [
        {
          title: election.title ?? "",
          candidates: firstQuestion?.candidates ?? election.candidates,
        },
        ...(election.questions ?? []).slice(1),
      ].map((question: { title?: string; candidates?: Candidate[] }) => ({
        title: question.title ?? "",
        options: (question.candidates ?? [])
          .map((option) => option.name?.trim() ?? "")
          .filter(Boolean),
      })),
      words,
    ),
  );
  const parsed = useMemo(
    () => parseBallotText(ballotText, words),
    [ballotText, words],
  );
  const isText = mode === "text";

  const updateRow = (
    id: string,
    field: keyof Omit<CandidateRow, "id">,
    value: string,
  ) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, [field]: value } : row,
      ),
    );
  };

  // Which answer is open for its description and reason (details on).
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const toggleRow = (id: string) =>
    setExpandedId((current) => (current === id ? null : id));

  const blankRow = (): CandidateRow => ({
    id: crypto.randomUUID(),
    name: "",
    shortBio: "",
    whyElectMe: "",
  });

  // A new answer goes at the end and opens, as in the create form.
  const addRow = () => {
    const row = blankRow();
    setRows((prev) => [...prev, row]);
    setExpandedId(row.id);
  };

  /** Change one field of one answer of an extra question. */
  const updateExtra = (
    questionId: string,
    rowId: string,
    field: keyof Omit<CandidateRow, "id">,
    value: string,
  ) =>
    setMoreQuestions((prev) =>
      prev.map((item) =>
        item.id === questionId
          ? {
              ...item,
              rows: item.rows.map((option) =>
                option.id === rowId ? { ...option, [field]: value } : option,
              ),
            }
          : item,
      ),
    );

  const removeRow = (id: string) => {
    setRows((prev) =>
      prev.length <= 1 ? prev : prev.filter((r) => r.id !== id),
    );
  };

  // As when creating, the first question is also the election's name.
  const electionTitle = isText ? (parsed.questions[0]?.title ?? "") : title;

  const candidatesPayload = isText
    ? optionsWithDetails(parsed.questions[0]?.options ?? [], keptDetails)
    : rows
        .map(({ id, name, shortBio, whyElectMe }) => ({
          id,
          name: name.trim(),
          shortBio: shortBio.trim(),
          whyElectMe: whyElectMe.trim(),
        }))
        .filter((c) => c.name.length > 0);

  // The first question's title is left empty so the API uses the election
  // title: changing "What are you asking?" then changes the ballot too.
  const questionsPayload = isText
    ? parsed.questions.map((question, index) => ({
        title: index === 0 ? "" : question.title,
        candidates: optionsWithDetails(question.options, keptDetails),
      }))
    : [
        {
          title: "",
          candidates: candidatesPayload,
        },
        ...moreQuestions.map((question) => ({
          title: question.title.trim(),
          candidates: question.rows
            .map(({ name, shortBio, whyElectMe }) => ({
              name: name.trim(),
              shortBio: shortBio.trim(),
              whyElectMe: whyElectMe.trim(),
            }))
            .filter((option) => option.name.length > 0),
        })),
      ];

  /** Text -> form: what was typed becomes the inputs, nothing is retyped. */
  const switchToFields = () => {
    const [first, ...rest] = parsed.questions;
    setTitle(first?.title ?? "");
    setRows(rowsFromOptions(first?.options ?? [], keptDetails));
    setMoreQuestions(
      rest.map((question) => ({
        id: crypto.randomUUID(),
        title: question.title,
        rows: rowsFromOptions(question.options, keptDetails),
      })),
    );
    if (keptDetails.size) setShowDetails(true);
    setMode("fields");
  };

  /** Form -> text. Answer descriptions are kept aside and come back later. */
  const switchToText = () => {
    const all = [{ title, rows }, ...moreQuestions];
    setKeptDetails(collectDetails(all.flatMap((question) => question.rows)));
    setBallotText(
      ballotToText(
        all.map((question) => ({
          title: question.title,
          options: question.rows
            .map((row) => row.name.trim())
            .filter(Boolean),
        })),
        words,
      ),
    );
    setMode("text");
  };

  const formRef = useRef<HTMLFormElement>(null);
  // Each refused save opens the plan dialog once; closing it remembers which.
  const [limitClosedFor, setLimitClosedFor] = useState<UpdateElectionState | null>(null);
  const limitOpen = Boolean(state.upgrade) && !isPending && limitClosedFor !== state;

  // Validation errors the form had no place for (no title, too few answers).
  const formError = state.errors?.title?.[0] ?? state.errors?.candidates?.[0];


  return (
    <AdminPanel>
      <form ref={formRef} action={formAction} className="space-y-6 px-5 py-6 sm:px-6">
        <input
          type="hidden"
          name="electionId"
          value={election.id}
        />

        <input
          type="hidden"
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
        <input
          type="hidden"
          name="communityId"
          value={communityId}
          readOnly
        />
        <BallotModeSwitch
          mode={mode}
          onText={switchToText}
          onFields={switchToFields}
        />

        {isText ? (
          <>
            <input type="hidden" name="title" value={electionTitle} readOnly />
            <BallotTextEditor
              value={ballotText}
              onChange={setBallotText}
              parsed={parsed}
            />
          </>
        ) : (
          <section className="space-y-3">
            <QuestionCard
              heading={moreQuestions.length ? fill(ui.questionN, { n: 1 }) : ui.questionLabel}
            >
              <label className="block">
                <span className={FIELD_HINT}>{ui.questionHint}</span>
                <input
                  className={`${FIELD} mt-2`}
                  name="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={ui.questionExample}
                  aria-label={ui.questionLabel}
                />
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
                      canRemove={rows.length > 1}
                      hideExtra={hideExtra}
                    />
                  ))}
                </div>
                <div className="mt-2">
                  <button type="button" className={TEXT_ACTION} onClick={addRow}>
                    <Plus aria-hidden className="h-4 w-4" />
                    {ui.addCandidate}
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
                  value={question.title}
                  placeholder={ui.questionDeciding}
                  aria-label={fill(ui.questionN, { n: questionIndex + 2 })}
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
                          updateExtra(question.id, row.id, field, value)
                        }
                        onRemove={() =>
                          setMoreQuestions((prev) =>
                            prev.map((item) =>
                              item.id === question.id
                                ? {
                                    ...item,
                                    rows: item.rows.filter(
                                      (option) => option.id !== row.id,
                                    ),
                                  }
                                : item,
                            ),
                          )
                        }
                        canRemove={question.rows.length > 2}
                        hideExtra={hideExtra}
                      />
                    ))}
                  </div>
                  <div className="mt-2">
                    <button
                      type="button"
                      className={TEXT_ACTION}
                      onClick={() => {
                        const row = blankRow();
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
              onClick={() =>
                setMoreQuestions((prev) => [
                  ...prev,
                  { id: crypto.randomUUID(), title: "", rows: [blankRow(), blankRow()] },
                ])
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-semibold text-slate-600 transition-colors hover:border-slate-400 hover:bg-white hover:text-ink"
            >
              <Plus aria-hidden className="h-4 w-4" />
              {ui.addQuestion}
            </button>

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

        <div className="space-y-5 border-t border-slate-100 pt-6">
          <ElectionSchedule
            defaultStart={election.startDate}
            defaultEnd={election.endDate}
            startError={state.errors?.startDate?.[0]}
            endError={state.errors?.endDate?.[0]}
          />
          <label className="block">
            <span className={`${FIELD_LABEL} mb-2`}>{ui.descOptional}</span>
            <textarea
              className={FIELD}
              rows={4}
              name="description"
              defaultValue={election.description ?? ""}
              placeholder={ui.electionDescPh}
            />
          </label>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <Button className="w-full" type="submit" disabled={isPending}>
            {isPending ? ui.saving : ui.updateElection}
          </Button>
          {state.message ? (
            <p
              role={state.success ? undefined : "alert"}
              className={`mt-3 text-sm font-semibold ${
                state.success ? "text-emerald-700" : "text-red-600"
              }`}
            >
              {state.message}
            </p>
          ) : null}
          {formError ? (
            <p role="alert" className="mt-3 text-sm font-semibold text-red-600">
              {formError}
            </p>
          ) : null}
        </div>

        <PlanLimitModal
          open={limitOpen}
          onClose={() => setLimitClosedFor(state)}
          limit={state.limit}
          onPaid={() => {
            // Paid once: save again, which uses the pass up for this vote.
            setLimitClosedFor(state);
            formRef.current?.requestSubmit();
          }}
        />
      </form>
    </AdminPanel>
  );
}