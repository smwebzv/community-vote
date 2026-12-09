import Link from "next/link";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { AppNav, PublicNav } from "@/components/nav";
import { Card } from "@/components/ui";
import { PAGE_SHELL } from "@/lib/layout";
import { noIndex } from "@/lib/seo";
import { JoinInviteForm } from "@/components/community/join-invite-form";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
import { fill } from "@/lib/i18n/ui";
import { notFound } from "next/navigation";
import { isSafeId } from "@/lib/api-path";

export async function generateMetadata(): Promise<Metadata> {
  const t = getMessages(await getRequestLocale());
  return {
    ...noIndex,
    title: t.auth.joinTitle,
  };
}

async function getCommunityTitle(communityId: string, fallback: string) {
  try {
    // Only the community this link names, by its id: never the full list.
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/community?id=${encodeURIComponent(communityId)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return fallback;
    const list = await res.json();
    const match: { title?: string } | undefined = Array.isArray(list)
      ? list[0]
      : undefined;
    return match?.title ?? fallback;
  } catch {
    return fallback;
  }
}

type Membership = "member" | "pending" | "none";

/** Is the logged in user already in (or waiting for) this community? */
async function getMembership(
  communityId: string,
  accessToken: string,
  userId: string | null,
): Promise<Membership> {
  const headers = { Authorization: `Bearer ${accessToken}` };
  const api = process.env.NEXT_PUBLIC_API_URL;
  try {
    const [mine, pending] = await Promise.all([
      userId
        ? fetch(`${api}/community/${userId}`, { headers, cache: "no-store" })
        : null,
      fetch(`${api}/community/me/pending`, { headers, cache: "no-store" }),
    ]);

    if (mine?.ok) {
      const data = await mine.json();
      const all: { id: string }[] = [
        ...(data?.admins ?? []),
        ...(data?.members ?? []),
      ];
      if (all.some((c) => c.id === communityId)) return "member";
    }
    if (pending.ok) {
      const list = await pending.json();
      if (Array.isArray(list) && list.some((c) => c?.id === communityId)) {
        return "pending";
      }
    }
  } catch {
    // fall through: let the join request decide
  }
  return "none";
}

export default async function InvitePage({
  params,
}: {
  params: Promise<{ communityId: string }>;
}) {
  const { communityId } = await params;
  // The join form posts this id into an API path: plain ids only.
  if (!isSafeId(communityId)) notFound();
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  const loggedIn = Boolean(accessToken);
  const userCookie = cookieStore.get("user")?.value;
  let userId: string | null = null;
  try {
    userId = userCookie ? JSON.parse(userCookie).id : null;
  } catch {
    userId = null;
  }
  const ui = getMessages(await getRequestLocale()).ui;
  const [title, membership] = await Promise.all([
    getCommunityTitle(communityId, ui.inviteThisCommunity),
    accessToken
      ? getMembership(communityId, accessToken, userId)
      : Promise.resolve<Membership>("none"),
  ]);

  return (
    <>
      {loggedIn ? <AppNav /> : <PublicNav />}
      <main
        className={`${PAGE_SHELL} flex min-h-[calc(100dvh-5.5rem)] items-center justify-center py-10`}
      >
        <div className="w-full max-w-xl">
          <Card>
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-accent">
              {ui.inviteEyebrow}
            </p>
            <h1 className="font-display mt-2 text-3xl font-medium text-slate-950 tracking-tight">
              {fill(ui.inviteJoin, { title })}
            </h1>
            <p className="mt-2 text-slate-600">
              {ui.inviteLead}
            </p>

            {loggedIn && membership === "member" ? (
              <div className="mt-6 space-y-3">
                <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  {ui.inviteAlready}
                </p>
                <Link
                  href={`/community/${communityId}`}
                  className="flex w-full items-center justify-center rounded-2xl bg-accent px-4 py-3 text-sm font-bold text-cream hover:bg-wine-deep"
                >
                  {ui.inviteOpen}
                </Link>
              </div>
            ) : loggedIn && membership === "pending" ? (
              <div className="mt-6 space-y-3">
                <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  {ui.inviteWaiting}
                </p>
                <Link
                  href="/my-communities"
                  className="flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-950 hover:bg-slate-50"
                >
                  {ui.inviteBack}
                </Link>
              </div>
            ) : loggedIn ? (
              <JoinInviteForm communityId={communityId} communityTitle={title} />
            ) : (
              <div className="mt-6 space-y-3">
                <Link
                  href={`/register?communityId=${communityId}`}
                  className="flex w-full items-center justify-center rounded-2xl bg-accent px-4 py-3 text-sm font-bold text-cream hover:bg-wine-deep"
                >
                  {ui.inviteCreate}
                </Link>
                <Link
                  href={`/login?communityId=${communityId}`}
                  className="flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-950 hover:bg-slate-50"
                >
                  {ui.inviteHaveAccount}
                </Link>
              </div>
            )}
          </Card>
        </div>
      </main>
    </>
  );
}
