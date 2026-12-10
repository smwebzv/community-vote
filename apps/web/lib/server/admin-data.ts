import { cache } from "react";
import { cookies } from "next/headers";
import { apiPath } from "@/lib/api-path";
import type { SwitchCommunity } from "@/lib/community-switch";

/**
 * Small server-side readers shared by the admin layout and its pages.
 * Wrapped in React `cache`, so asking for the same thing twice in one request
 * (layout + page) only hits the API once.
 */

export type Member = {
  id: string;
  name: string;
  email: string;
  memberStatus: string;
};

/** An admin of the community: `id` is the membership, `memberId` the user. */
export type CommunityAdmin = {
  id: string;
  memberId: string;
  name: string;
  email: string;
};

export const getSession = cache(async () => {
  const store = await cookies();
  const raw = store.get("user")?.value;
  let user: { id?: string; name?: string; email?: string } | null = null;
  try {
    user = raw ? JSON.parse(raw) : null;
  } catch {
    user = null;
  }
  return { accessToken: store.get("access_token")?.value, user };
});

async function api<T>(path: string): Promise<T | null> {
  const { accessToken } = await getSession();
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/** The communities of the signed-in user, the ones they run first. */
export const getMyCommunities = cache(async (): Promise<SwitchCommunity[]> => {
  const { user } = await getSession();
  if (!user?.id) return [];
  const data = await api<{
    admins?: { id: string; title: string }[];
    members?: { id: string; title: string }[];
  }>(`/community/${user.id}`);
  return [
    ...(data?.admins ?? []).map((c) => ({ ...c, isAdmin: true })),
    ...(data?.members ?? []).map((c) => ({ ...c, isAdmin: false })),
  ];
});

/** Name of one community the signed-in user belongs to. */
export const getCommunityName = async (communityId: string) =>
  (await getMyCommunities()).find((c) => c.id === communityId)?.title ??
  "Community";

/** Members of a community (admin only on the API side). */
export const getMembers = cache(async (communityId: string) => {
  const data = await api<{
    voters?: Member[];
    admins?: CommunityAdmin[];
    pendingVotersCount?: number;
  }>(apiPath`/users/voters/${communityId}`);
  const admins: CommunityAdmin[] = Array.isArray(data?.admins)
    ? data!.admins!
    : [];

  const voters: Member[] = Array.isArray(data?.voters) ? data!.voters! : [];
  const members = [...voters].sort((a, b) => {
    if (a.memberStatus === b.memberStatus) return a.name.localeCompare(b.name);
    if (a.memberStatus === "PENDING") return -1;
    if (b.memberStatus === "PENDING") return 1;
    return a.name.localeCompare(b.name);
  });
  const pendingCount =
    data?.pendingVotersCount ??
    members.filter((m) => m.memberStatus === "PENDING").length;

  return { members, admins, pendingCount };
});
