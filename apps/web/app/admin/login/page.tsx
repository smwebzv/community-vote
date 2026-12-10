'use client';
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button, Card, Input } from "@/components/ui";
import { GoogleButton } from "@/components/auth/google-button";
import { UnconfirmedNotice } from "@/components/auth/unconfirmed-notice";
import { useActionState } from "react";
import { loginUser, type LoginDataResponse } from "@/app/actions/user/login/actions";
import { useI18n } from "@/components/i18n/language-provider";
const initialState: LoginDataResponse = {
  values: {
    user: null,
    accessToken: "",
    refreshToken: ""
  }
};
export default function AdminLoginPage() {
    const { t } = useI18n();
    const ui = t.ui;

    const [state, formAction, isPending] = useActionState(loginUser, initialState);
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-4 py-8">
      <Card className="w-full max-w-md">
        <div className="mb-4 flex items-center gap-3"><span className="rounded-2xl bg-slate-950 p-3 text-white"><ShieldCheck className="h-5 w-5" /></span><div><h1 className="font-display text-2xl font-medium tracking-tight">{ui.adminLoginTitle}</h1><p className="text-sm text-slate-500">{ui.adminLoginLead}</p></div></div>
        {state.unconfirmedEmail ? <UnconfirmedNotice email={state.unconfirmedEmail} /> : null}
        <GoogleButton />
        <form className="mt-6 space-y-4" action={formAction}>
          <Input key={`email-${state.values?.user?.email ?? ""}`} label={t.auth.email} name="email" type="email" placeholder="you@example.com" defaultValue={state.values?.user?.email} errors={state.errors?.email} />
          <Input key={`password-${state.values?.user?.password ?? ""}`} label={t.auth.password} name="password" type="password" placeholder={t.auth.password} defaultValue={state.values?.user?.password} errors={state.errors?.password} />
            <input type="hidden" name="role" value="ADMIN" />
          <div className="-mt-1 text-right">
            <Link href="/forgot-password" className="text-sm font-semibold text-slate-600 underline decoration-accent decoration-2 underline-offset-4 hover:text-slate-950">{t.ui.forgotLink}</Link>
          </div>
          <Button className="w-full" type="submit" disabled={isPending}>{isPending ? t.auth.submitting : t.auth.submit}</Button>
        </form>
        <p className="mt-4 text-center text-xs text-slate-500">{ui.adminLoginNote}</p>
      </Card>
    </main>
  );
}
