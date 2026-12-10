"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button, Input } from "@/components/ui";
import {
  registerUser,
  type RegisterState,
} from "@/app/actions/user/register/actions";
import { useI18n } from "@/components/i18n/language-provider";
import {
  EmailTypoHint,
  useEmailTypoCheck,
} from "@/components/auth/email-typo-hint";
import { CommunitySearch } from "@/components/auth/community-search";
import { UnconfirmedNotice } from "@/components/auth/unconfirmed-notice";
import { track } from "@/lib/analytics";

const initialState: RegisterState = {};

type Community = {
  id: string;
  title: string;
};

export default function RegisterForm() {
  const searchParams = useSearchParams();
  const inviteCommunityId = searchParams.get("communityId");

  const [communityType, setCommunityType] = useState<"new" | "join">(
    inviteCommunityId ? "join" : "new",
  );
  const [inviteCommunity, setInviteCommunity] = useState<Community | null>(
    null,
  );
  const [state, formAction, isPending] = useActionState(
    registerUser,
    initialState,
  );
  const { t, locale } = useI18n();
  const emailTypo = useEmailTypoCheck();

  useEffect(() => {
    if (!inviteCommunityId) return;

    setCommunityType("join");
    // Only the community this invite names, by its id: never the full list.
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/community?id=${encodeURIComponent(inviteCommunityId)}`,
    )
      .then((res) => res.json())
      .then((data) => {
        const match: Community | undefined = Array.isArray(data) ? data[0] : undefined;
        setInviteCommunity(
          match ?? { id: inviteCommunityId, title: "Community" },
        );
      })
      .catch(() => {
        setInviteCommunity({ id: inviteCommunityId, title: "Community" });
      });
  }, [inviteCommunityId]);

  useEffect(() => {
    if (state.registeredEmail) track("sign_up", { method: "email" });
  }, [state.registeredEmail]);

  const isInviteFlow = Boolean(inviteCommunityId);
  const loginHref = isInviteFlow
    ? `/login?communityId=${inviteCommunityId}`
    : "/login";

  if (state.registeredEmail) {
    return (
      <AuthShell eyebrow={t.auth.created} title={t.ui.confirmEyebrow}>
        <UnconfirmedNotice email={state.registeredEmail} />
        <Link
          href={loginHref}
          className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-accent px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent/90"
        >
          {t.nav.login}
        </Link>
      </AuthShell>
    );
  }

  // Whoever creates a community is its admin at once: nobody approves them.
  const lead = communityType === "join" ? t.auth.registerLead : undefined;

  return (
    <AuthShell
      eyebrow={t.auth.registerEyebrow}
      title={isInviteFlow ? t.auth.joinTitle : t.auth.registerTitle}
      lead={isInviteFlow ? t.auth.joinLead : lead}
    >
      {isInviteFlow && inviteCommunity ? (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="eyebrow">{t.auth.joining}</p>
          <p className="mt-1 font-semibold text-slate-950">
            {inviteCommunity.title}
          </p>
        </div>
      ) : null}

      <form
        className="mt-7 space-y-4"
        action={formAction}
        onSubmit={emailTypo.guardSubmit}
      >
        <Input
          label={t.auth.fullName}
          name="name"
          placeholder={t.auth.yourName}
          errors={state.errors?.name}
          defaultValue={state.fields?.name}
        />
        <Input
          label={t.auth.email}
          name="email"
          type="email"
          placeholder="you@example.com"
          errors={state.errors?.email}
          defaultValue={state.fields?.email}
          {...emailTypo.inputProps}
        />
        {emailTypo.suggestion ? (
          <EmailTypoHint
            suggestion={emailTypo.suggestion}
            blocked={emailTypo.blocked}
            onFix={emailTypo.fix}
            onKeep={emailTypo.keep}
          />
        ) : null}
        {state.errors?.email?.[0]?.toLowerCase().includes("already exists") ? (
          <p className="-mt-2 text-sm text-slate-600">
            {t.auth.alreadyHave}{" "}
            <Link
              href={loginHref}
              className="font-semibold text-slate-950 underline decoration-accent decoration-2 underline-offset-4"
            >
              {t.auth.logInInstead}
            </Link>
            {isInviteFlow ? ` ${t.auth.joinAfterLogin}` : "."}
          </p>
        ) : null}
        <Input
          label={t.auth.password}
          name="password"
          type="password"
          placeholder={t.auth.createPassword}
          errors={state.errors?.password}
          defaultValue={state.fields?.password}
        />

        <input type="hidden" name="communityType" value={communityType} />
        <input type="hidden" name="locale" value={locale} />

        {isInviteFlow ? (
          <input
            type="hidden"
            name="communityId"
            value={inviteCommunityId ?? ""}
          />
        ) : (
          <>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={communityType === "new" ? "dark" : "outline"}
                onClick={() => setCommunityType("new")}
              >
                {t.auth.createCommunity}
              </Button>
              <Button
                type="button"
                variant={communityType === "join" ? "dark" : "outline"}
                onClick={() => setCommunityType("join")}
              >
                {t.auth.joinCommunity}
              </Button>
            </div>

            {communityType === "new" ? (
              <Input
                label={t.auth.communityName}
                name="communityTitle"
                placeholder={t.auth.communityName}
                errors={state.errors?.communityTitle}
                defaultValue={state.fields?.communityTitle}
              />
            ) : (
              <CommunitySearch
                name="communityId"
                errors={state.errors?.communityId}
              />
            )}
          </>
        )}

        <Button variant="accent" className="w-full py-3.5" type="submit" disabled={isPending}>
          {isPending ? t.auth.registering : t.auth.submitRegister}
        </Button>
        <p className="text-center text-xs leading-relaxed text-slate-500">
          {t.auth.agree}{" "}
          <Link href="/terms" target="_blank" className="font-semibold underline underline-offset-2 hover:text-slate-950">
            {t.auth.terms}
          </Link>{" "}
          &amp;{" "}
          <Link href="/privacy" target="_blank" className="font-semibold underline underline-offset-2 hover:text-slate-950">
            {t.auth.privacy}
          </Link>
          .
        </p>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        {t.auth.alreadyAccount}{" "}
        <Link
          href={loginHref}
          className="font-semibold text-slate-950 underline decoration-accent decoration-2 underline-offset-4"
        >
          {t.nav.login}
        </Link>
      </p>
    </AuthShell>
  );
}
