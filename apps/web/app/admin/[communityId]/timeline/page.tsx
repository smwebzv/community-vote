import { CommunityTimeline } from "@/components/community/community-timeline";
import { getElections } from "@/app/actions/election/get/actions";
import { getCommunityName } from "@/lib/server/admin-data";
import { PAGE_SHELL } from "@/lib/layout";
import { getUi } from "@/lib/i18n/server-ui";

/** The timeline for admins. Members see theirs at /community/[communityId]. */
export default async function AdminTimelinePage({
  params,
}: {
  params: Promise<{ communityId: string }>;
}) {
  const { communityId } = await params;
  const [elections, name, ui] = await Promise.all([
    getElections(communityId),
    getCommunityName(communityId),
    getUi(),
  ]);

  return (
    <div className={`${PAGE_SHELL} py-8`}>
      {elections.ok ? (
        <CommunityTimeline
          name={name}
          elections={elections.elections}
          communityId={communityId}
          isAdmin
        />
      ) : (
        <p className="text-sm text-red-600">{ui.errorPrefix} {elections.error}</p>
      )}
    </div>
  );
}
