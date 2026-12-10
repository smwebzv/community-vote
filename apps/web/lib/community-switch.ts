/** A community in the sidebar's switcher. */
export type SwitchCommunity = { id: string; title: string; isAdmin: boolean };

/**
 * Where picking a community leads: the same section of the other workspace
 * (members to members), or the timeline when the user is only a member there.
 * One election's page has no twin elsewhere, so it leads to the list.
 */
export function switchHref({ id, isAdmin }: SwitchCommunity, pathname: string) {
  if (!isAdmin) return `/community/${id}`;
  const [, area, , section] = pathname.split("/");
  return `/admin/${id}/${(area === "admin" && section) || "dashboard"}`;
}
