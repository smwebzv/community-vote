"use client";

import type { CommunitySearchMin } from "@community-vote/shared";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";

type Community = { id: string; title: string };

/** Letters typed before the form asks the API (the same floor as the API's). */
const MIN_CHARS: CommunitySearchMin = 3;

/**
 * Joining an existing community at sign-up: a search, never a list. Nothing
 * shows until three letters are typed, and the API answers with only a few
 * matches, so the form can't be used to see or count every community.
 */
export function CommunitySearch({
  name,
  errors,
  exclude = [],
}: {
  /** Field name of the chosen community's id. */
  name: string;
  errors?: string[];
  /** Communities left out of the matches (the ones the person is already in). */
  exclude?: string[];
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Community | null>(null);
  // The last answer and the search it was for: shown only while the search
  // box still says the same thing.
  const [found, setFound] = useState<{
    query: string;
    items: Community[];
    failed: boolean;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const q = query.trim();
  const searching = !picked && q.length >= MIN_CHARS;

  useEffect(() => {
    if (!searching) return;
    const controller = new AbortController();
    // Wait for a pause in typing, then ask once.
    const timer = setTimeout(() => {
      fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/community?search=${encodeURIComponent(q)}`,
        { signal: controller.signal },
      )
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error())))
        .then((data) =>
          setFound({ query: q, items: Array.isArray(data) ? data : [], failed: false }),
        )
        .catch(() => {
          if (!controller.signal.aborted) setFound({ query: q, items: [], failed: true });
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, searching]);

  const last = searching && found?.query === q ? found : null;
  const answer = last && {
    ...last,
    items: last.items.filter((c) => !exclude.includes(c.id)),
  };
  const error = errors?.[0];

  if (picked) {
    return (
      <div>
        <span className="eyebrow mb-1.5 block">{t.auth.findCommunity}</span>
        <input type="hidden" name={name} value={picked.id} />
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="min-w-0 truncate font-semibold text-slate-950">{picked.title}</p>
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setQuery("");
              requestAnimationFrame(() => inputRef.current?.focus());
            }}
            className="shrink-0 text-sm font-semibold text-slate-700 underline decoration-accent decoration-2 underline-offset-4 hover:text-slate-950"
          >
            {t.auth.changeCommunity}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <label htmlFor="community-search" className="eyebrow mb-1.5 block">
        {t.auth.findCommunity}
      </label>
      <input type="hidden" name={name} value="" />
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        />
        <input
          ref={inputRef}
          id="community-search"
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // Enter picks the only match; it never submits the form from here.
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (answer?.items.length === 1) setPicked(answer.items[0]);
          }}
          placeholder={t.auth.communityName}
          aria-describedby="community-search-status"
          className={`w-full rounded-2xl border bg-white py-3 pl-11 pr-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
            error
              ? "border-red-500 focus:ring-red-500/15"
              : "border-slate-300 focus:border-accent focus:ring-accent/15"
          }`}
        />
      </div>

      {answer && answer.items.length > 0 ? (
        <ul className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {answer.items.map((c) => (
            <li key={c.id} className="border-t border-slate-100 first:border-t-0">
              <button
                type="button"
                onClick={() => setPicked(c)}
                className="block w-full truncate px-4 py-3 text-left font-medium text-slate-950 transition hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
              >
                {c.title}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <p id="community-search-status" aria-live="polite" className="mt-1.5 text-sm text-slate-500">
        {!searching
          ? t.auth.findCommunityHint
          : !answer
            ? t.auth.searching
            : answer.failed
              ? t.auth.findCommunityError
              : answer.items.length === 0
                ? fill(t.auth.findCommunityNone, { q })
                : null}
      </p>
      {error ? <p className="mt-1 text-sm text-red-500">{error}</p> : null}
    </div>
  );
}
