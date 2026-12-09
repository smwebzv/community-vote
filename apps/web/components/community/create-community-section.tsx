"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users } from "lucide-react";
import {
  createCommunity,
  type CreateCommunityState,
} from "@/app/actions/community/create/actions";
import {
  joinCommunity,
  type JoinCommunityState,
} from "@/app/actions/community/join/actions";
import { useI18n } from "@/components/i18n/language-provider";
import { CommunitySearch } from "@/components/auth/community-search";

type Props = {
  excludeIds?: string[];
  empty?: boolean;
};

const createInitial: CreateCommunityState = {};
const joinInitial: JoinCommunityState = {};

const inputClass =
  "mt-2 w-full min-w-0 max-w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-950 outline-none placeholder:text-slate-400 focus:border-slate-950";

export function CreateCommunitySection({
  excludeIds = [],
  empty = false,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "join">("create");
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const { t } = useI18n();
  const M = t.my;

  const [createState, createAction, createPending] = useActionState(
    createCommunity,
    createInitial,
  );
  const [joinState, joinAction, joinPending] = useActionState(
    joinCommunity,
    joinInitial,
  );

  const start = (next: "create" | "join") => {
    setMode(next);
    setOpen(true);
  };

  useEffect(() => {
    if (createState.message) {
      setSuccessBanner(createState.message);
      setOpen(false);
      setMode("create");
      router.refresh();
    }
  }, [createState.message, router]);

  useEffect(() => {
    if (joinState.message) {
      setSuccessBanner(joinState.message);
      setOpen(false);
      setMode("create");
      router.refresh();
    }
  }, [joinState.message, router]);

  useEffect(() => {
    if (!successBanner) return;
    const t = setTimeout(() => setSuccessBanner(null), 6000);
    return () => clearTimeout(t);
  }, [successBanner]);

  const isPending = createPending || joinPending;

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-medium tracking-tight text-slate-950 sm:text-4xl">
            {M.title}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500 sm:text-base">
            {empty ? M.leadEmpty : M.lead}
          </p>
        </div>
        {!open && !empty ? (
          <button
            type="button"
            onClick={() => start("create")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-cream transition hover:bg-wine-deep sm:w-auto sm:py-2.5"
          >
            <Plus className="h-4 w-4" />
            {M.newCommunity}
          </button>
        ) : null}
      </div>

      {successBanner ? (
        <div
          role="status"
          className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <p className="font-semibold">{successBanner}</p>
          <button
            type="button"
            onClick={() => setSuccessBanner(null)}
            className="shrink-0 font-semibold text-emerald-700/80 hover:text-emerald-950"
            aria-label={M.dismiss}
          >
            {M.dismiss}
          </button>
        </div>
      ) : null}

      {empty && !open ? (
        <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white px-5 py-10 text-center sm:px-8">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
            <Users className="h-7 w-7" />
          </span>
          <p className="mt-4 font-display text-lg font-bold text-slate-950">
            {M.emptyTitle}
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
            {M.emptyBody}
          </p>
          <div className="mx-auto mt-8 grid w-full max-w-md grid-cols-1 gap-3 sm:max-w-lg sm:grid-cols-2">
            <button
              type="button"
              onClick={() => start("create")}
              className="group flex flex-col items-start rounded-3xl bg-accent px-5 py-5 text-left text-cream transition hover:bg-wine-deep"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10">
                <Plus className="h-5 w-5" />
              </span>
              <span className="mt-4 text-[15px] font-bold">{M.createTitle}</span>
              <span className="mt-1 text-sm leading-snug text-white/65">
                {M.createHint}
              </span>
            </button>
            <button
              type="button"
              onClick={() => start("join")}
              className="flex flex-col items-start rounded-3xl border border-slate-200 bg-slate-50 px-5 py-5 text-left transition hover:border-slate-300 hover:bg-white"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-700 ring-1 ring-slate-200">
                <Users className="h-5 w-5" />
              </span>
              <span className="mt-4 text-[15px] font-bold text-slate-950">
                {M.joinTitle}
              </span>
              <span className="mt-1 text-sm leading-snug text-slate-500">
                {M.joinHint}
              </span>
            </button>
          </div>
        </div>
      ) : null}

      {open ? (
        <div className="mb-8 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode("create")}
              className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                mode === "create"
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {M.createNew}
            </button>
            <button
              type="button"
              onClick={() => setMode("join")}
              className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                mode === "join"
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {M.joinExisting}
            </button>
          </div>

          {mode === "create" ? (
            <form action={createAction}>
              <label className="block">
                <span className="text-sm font-medium text-slate-600">
                  {M.nameLabel}
                </span>
                <input
                  name="title"
                  className={inputClass}
                  placeholder={M.namePlaceholder}
                  defaultValue={createState.values?.title ?? ""}
                  autoFocus
                />
                {createState.errors?.title?.[0] ? (
                  <span className="mt-1 block text-sm text-red-500">
                    {createState.errors.title[0]}
                  </span>
                ) : null}
              </label>

              {createState.errors?.message ? (
                <p className="mt-3 text-sm font-semibold text-red-600">
                  {createState.errors.message}
                </p>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  {M.createHelp}
                </p>
              )}

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 sm:py-2.5"
                >
                  {M.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-cream hover:bg-wine-deep disabled:opacity-60 sm:py-2.5"
                >
                  {createPending ? M.creating : M.create}
                </button>
              </div>
            </form>
          ) : (
            <form action={joinAction}>
              {/* A search, never the full list of communities. */}
              <CommunitySearch
                name="communityId"
                errors={joinState.errors?.communityId}
                exclude={excludeIds}
              />

              {joinState.errors?.message ? (
                <p className="mt-3 text-sm font-semibold text-red-600">
                  {joinState.errors.message}
                </p>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  {M.joinHelp}
                </p>
              )}

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 sm:py-2.5"
                >
                  {M.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-cream hover:bg-wine-deep disabled:opacity-60 sm:py-2.5"
                >
                  {joinPending ? M.joining : M.requestJoin}
                </button>
              </div>
            </form>
          )}
        </div>
      ) : null}
    </>
  );
}
