import { cookies } from "next/headers";
import { AppNav } from "@/components/nav";
import { CommunityTimeline } from "@/components/community/community-timeline";
import { getElections } from "@/app/actions/election/get/actions";
import { getCommunityName } from "@/lib/server/admin-data";
import { PAGE_SHELL } from "@/lib/layout";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
import { notFound, redirect } from "next/navigation";
import { apiPath, isSafeId } from "@/lib/api-path";

export default async function CommunityTimelinePage({
  params,
}: {
  params: Promise<{ communityId: string }>;
}) {
  const { communityId } = await params;
  if (!isSafeId(communityId)) notFound();
  const cookieStore = await cookies();
  const userCookie = cookieStore.get("user")?.value;
  const accessToken = cookieStore.get("access_token")?.value;
  if (!userCookie) return null;
  const user = JSON.parse(userCookie);

  // Elections and the admin check do not depend on each other.
  const [elections, communityRes, name] = await Promise.all([
    getElections(communityId),
    fetch(process.env.NEXT_PUBLIC_API_URL + apiPath`/community/${communityId}/${user.id}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }).catch(() => null), // API down: treat as "not admin", the timeline says the rest
    getCommunityName(communityId),
  ]);
  const admin: { isAdmin?: boolean } = communityRes?.ok
    ? await communityRes.json().catch(() => ({}))
    : {};
  // Admins have the timeline in their workspace, where the menu stays put.
  if (admin.isAdmin) redirect(`/admin/${communityId}/timeline`);
  const ui = getMessages(await getRequestLocale()).ui;

  const body = elections.ok ? (
    <CommunityTimeline
      name={name}
      elections={elections.elections}
      communityId={communityId}
      isAdmin={false}
    />
  ) : (
    <p className="text-sm text-red-600">{ui.errorPrefix} {elections.error}</p>
  );

  return (
    <>
      <AppNav communityId={communityId} />
      <main className={`${PAGE_SHELL} py-8 sm:py-10`}>{body}</main>
    </>
  );
}
