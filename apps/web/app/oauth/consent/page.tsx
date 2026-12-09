/**
 * HOW IT WORKS
 * "Allow Claude?" When an app (the Claude connector) asks to use someone's
 * account, Supabase's OAuth server sends them here with ?authorization_id=.
 * - Not logged in: to /login, which comes back here afterwards (?next=).
 * - The API (GET /oauth/authorizations/:id) says which app asks and where
 *   it goes back to. If the user already allowed that app, Supabase answers
 *   with the way back at once, and we go straight there.
 * - ConsentForm sends Allow or Deny; the browser then returns to the app.
 */
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { OAuthAuthorization } from "@community-vote/shared";
import { AuthShell } from "@/components/auth/auth-shell";
import { PublicNav } from "@/components/nav";
import { apiFetch } from "@/lib/api";
import { apiPath, isSafeId } from "@/lib/api-path";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
import { PAGE_SHELL } from "@/lib/layout";
import { httpUrl } from "@/lib/redirects";
import { ConsentForm } from "./consent-form";

export const metadata: Metadata = { robots: { index: false } };

export default async function ConsentPage({
  searchParams,
}: {
  searchParams: Promise<{ authorization_id?: string }>;
}) {
  const { authorization_id: id } = await searchParams;
  const t = getMessages(await getRequestLocale()).auth;
  const invalid = (
    <AuthShell
      eyebrow={t.consentEyebrow}
      title={t.consentInvalidTitle}
      lead={t.consentInvalid}
    >
      {null}
    </AuthShell>
  );

  let body = invalid;
  if (isSafeId(id)) {
    const login = `/login?next=${encodeURIComponent(`/oauth/consent?authorization_id=${id}`)}`;
    if (!(await cookies()).get("access_token")) redirect(login);

    const res = await apiFetch(apiPath`/oauth/authorizations/${id}`);
    if (res.status === 401) redirect(login);
    const details = res.ok
      ? ((await res.json().catch(() => null)) as OAuthAuthorization | null)
      : null;

    if (details && !("authorization_id" in details)) {
      const back = httpUrl(details.redirect_url);
      if (back) redirect(back);
    } else if (details) {
      const host = httpUrl(details.redirect_uri)
        ? new URL(details.redirect_uri).host
        : details.redirect_uri;
      const client = details.client.name || host;
      body = (
        <AuthShell
          eyebrow={t.consentEyebrow}
          title={t.consentTitle.replace("{client}", client)}
          lead={t.consentLead.replace("{client}", client)}
        >
          <p className="mt-4 text-sm text-slate-600">
            {t.consentWho
              .replace("{email}", details.user.email)
              .replace("{host}", host)}
          </p>
          <ConsentForm authorizationId={id} />
        </AuthShell>
      );
    }
  }

  return (
    <>
      <PublicNav />
      <main
        className={`${PAGE_SHELL} flex min-h-[calc(100dvh-5.5rem)] items-center justify-center py-8 sm:py-10`}
      >
        <div className="w-full">{body}</div>
      </main>
    </>
  );
}
