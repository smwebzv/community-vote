"use client";
import Link from "next/link";
import { Suspense, useActionState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { PublicNav } from "@/components/nav";
import { Button, Input } from "@/components/ui";
import { UnconfirmedNotice } from "@/components/auth/unconfirmed-notice";
import { PAGE_SHELL } from "@/lib/layout";
import { track } from "@/lib/analytics";
import { useI18n } from "@/components/i18n/language-provider";
import {
  loginUser,
  type LoginDataResponse,
} from "../actions/user/login/actions";
import { isSafeId } from "@/lib/api-path";
import { safeNextPath } from "@/lib/redirects";

const initialState: LoginDataResponse = {
  values: {
    user: null,
    accessToken: "",
    refreshToken: "",
  },
};

function LoginForm() {
  const searchParams = useSearchParams();
  // Only a plain id counts as an invite; anything else is ignored.
  const rawCommunityId = searchParams.get("communityId") ?? "";
  const communityId = isSafeId(rawCommunityId) ? rawCommunityId : "";
  const justRegistered = searchParams.get("registered") === "1";
  // A page that needs a login (e.g. "Allow Claude?") sends the user back there.
  const next = safeNextPath(searchParams.get("next"));
  const [state, formAction, isPending] = useActionState(
    loginUser,
    initialState,
  );
  const { t } = useI18n();

  useEffect(() => {
    if (!justRegistered) return;
    track("sign_up", { method: "email" });
  }, [justRegistered]);

  return (
    <AuthShell
      eyebrow={t.auth.loginEyebrow}
      title={t.auth.loginTitle}
      lead={communityId ? t.auth.loginLeadInvite : t.auth.loginLead}
    >
      {justRegistered ? (
        <p
          role="status"
          className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <span className="font-semibold">{t.auth.created}</span> {t.auth.createdBody}
        </p>
      ) : null}
      {state.unconfirmedEmail ? (
        <UnconfirmedNotice email={state.unconfirmedEmail} />
      ) : null}
      <form className="mt-7 space-y-4" action={formAction}>
        {communityId ? (
          <input type="hidden" name="communityId" value={communityId} />
        ) : null}
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <Input
          key={`email-${state.values?.user?.email ?? ""}`}
          label={t.auth.email}
          name="email"
          type="email"
          placeholder="you@example.com"
          defaultValue={state.values?.user?.email}
          errors={state.errors?.email}
        />
        <Input
          key={`password-${state.values?.user?.password ?? ""}`}
          label={t.auth.password}
          name="password"
          type="password"
          placeholder={t.auth.password}
          defaultValue={state.values?.user?.password}
          errors={state.errors?.password}
        />
        <div className="-mt-1 text-right">
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-slate-600 underline decoration-accent decoration-2 underline-offset-4 hover:text-slate-950"
          >
            {t.ui.forgotLink}
          </Link>
        </div>
        <Button
          variant="accent"
          className="w-full py-3.5"
          type="submit"
          disabled={isPending}
        >
          {isPending ? t.auth.submitting : t.auth.submit}
        </Button>
      </form>
      <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
        {t.auth.pendingNote}
      </div>
      <p className="mt-5 text-center text-sm text-slate-500">
        {t.auth.newVoter}{" "}
        <Link
          href={
            communityId ? `/register?communityId=${communityId}` : "/register"
          }
          className="font-semibold text-slate-950 underline decoration-accent decoration-2 underline-offset-4"
        >
          {t.auth.register}
        </Link>
      </p>
    </AuthShell>
  );
}

function LoginFallback() {
  const { t } = useI18n();
  return (
    <AuthShell eyebrow={t.auth.loginEyebrow} title={t.auth.loginTitle}>
      <p className="mt-3 text-slate-600">{t.auth.submitting}</p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <>
      <PublicNav />
      <main
        className={`${PAGE_SHELL} flex min-h-[calc(100dvh-5.5rem)] items-center justify-center py-8 sm:py-10`}
      >
        <div className="w-full">
          <Suspense fallback={<LoginFallback />}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </>
  );
}
