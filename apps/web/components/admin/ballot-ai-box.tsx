"use client";

import { useId, useState } from "react";
import type { BallotDraft } from "@community-vote/shared";
import { draftBallot } from "@/app/actions/election/draft/actions";
import { Button } from "@/components/ui";
import {
  FIELD,
  FIELD_HINT,
  FIELD_LABEL,
  TEXT_ACTION,
} from "@/components/admin/panel";
import { useI18n } from "@/components/i18n/language-provider";

/**
 * "Describe the vote": the admin says what people should decide in their own
 * words and AI writes the ballot into the text below, where it is checked and
 * edited like any other. `pending` is the form's, which locks the ballot
 * meanwhile, so nothing typed there is lost.
 */
export function BallotAiBox({
  communityId,
  pending,
  onPending,
  onDraft,
  onUndo,
}: {
  communityId: string;
  pending: boolean;
  onPending: (pending: boolean) => void;
  onDraft: (draft: BallotDraft) => void;
  /** Puts back what the draft replaced; absent when it replaced nothing. */
  onUndo?: () => void;
}) {
  const { t } = useI18n();
  const ui = t.ui;
  const textId = useId();
  const hintId = useId();
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);

  const write = async () => {
    setError(undefined);
    setDone(false);
    onPending(true);
    try {
      const result = await draftBallot(communityId, description);
      if (result.draft) {
        onDraft(result.draft);
        setDone(true);
      } else {
        setError(result.error);
      }
    } catch {
      setError(ui.aiFailed);
    } finally {
      onPending(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <label htmlFor={textId} className={FIELD_LABEL}>
        {ui.aiLabel}
      </label>
      <p id={hintId} className={`${FIELD_HINT} mb-2`}>
        {ui.aiHint}
      </p>
      <textarea
        id={textId}
        aria-describedby={hintId}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder={ui.aiPlaceholder}
        rows={3}
        className={`${FIELD} resize-y`}
      />
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          type="button"
          variant="outline"
          className="!py-2.5"
          onClick={write}
          disabled={pending || !description.trim()}
        >
          {pending ? ui.aiWriting : ui.aiWrite}
        </Button>
        <p className="min-w-0 flex-1 basis-60 text-[13px] leading-relaxed text-slate-500">
          {ui.aiPrivacy}
        </p>
      </div>
      <div role="status">
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        {done ? (
          <p className="mt-3 text-sm font-semibold text-emerald-700">
            {ui.aiDone}
          </p>
        ) : null}
      </div>
      {done && onUndo ? (
        <button
          type="button"
          className={`${TEXT_ACTION} -ml-2`}
          onClick={() => {
            onUndo();
            setDone(false);
          }}
        >
          {ui.aiUndo}
        </button>
      ) : null}
    </section>
  );
}
