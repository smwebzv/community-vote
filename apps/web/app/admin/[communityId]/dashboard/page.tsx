import { redirect } from "next/navigation";
import { OverviewScreen } from "@/components/admin/screens";
import { getElections } from "@/app/actions/election/get/actions";
import { getCommunityName, getMembers } from "@/lib/server/admin-data";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export default async function AdminOverviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ communityId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { communityId } = await params;
  const { tab } = await searchParams;

  // Old links used tabs on this page; they now have pages of their own.
  if (tab === "members") redirect(`/admin/${communityId}/users`);
  if (tab === "elections") redirect(`/admin/${communityId}/elections`);

  const [elections, { members, pendingCount }, communityName] =
    await Promise.all([
      getElections(communityId),
      getMembers(communityId),
      getCommunityName(communityId),
    ]);
  const ui = getMessages(await getRequestLocale()).ui;

  return (
    <OverviewScreen
      ui={ui}
      communityId={communityId}
      communityName={communityName}
      elections={elections}
      members={members}
      pendingCount={pendingCount}
    />
  );
}
