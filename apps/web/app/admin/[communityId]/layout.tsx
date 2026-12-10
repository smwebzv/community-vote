import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import {
  getCommunityName,
  getMembers,
  getMyCommunities,
  getSession,
} from "@/lib/server/admin-data";
import { noIndex } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isSafeId } from "@/lib/api-path";

export const metadata: Metadata = noIndex;

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ communityId: string }>;
}) {
  const { communityId } = await params;
  if (!isSafeId(communityId)) notFound();
  // Only the cookie is awaited (instant). The two API calls are started but
  // not awaited: blocking the layout on them left a blank screen on every
  // entry to the admin area, and the sidebar popped in with the page.
  const { user } = await getSession();
  const meta = Promise.all([
    getCommunityName(communityId),
    getMembers(communityId),
    getMyCommunities(),
  ]).then(([communityName, { pendingCount }, communities]) => ({
    communityName,
    pendingCount,
    communities,
  }));

  return (
    <AdminShell
      communityId={communityId}
      meta={meta}
      userName={user?.name}
      userEmail={user?.email}
    >
      <div>{children}</div>
    </AdminShell>
  );
}
