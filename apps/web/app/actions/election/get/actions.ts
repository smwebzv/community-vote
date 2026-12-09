import { apiFetch } from "@/lib/api";
import { Election, ElectionsResult } from "@/lib/types";
import { getUi } from "@/lib/i18n/server-ui";
import { apiPath } from "@/lib/api-path";

export async function getElections(communityId:string): Promise<ElectionsResult> {
  try {
    const res = await apiFetch(apiPath`/elections/${communityId}`);
    // 403 (pending member), 5xx, API down: the body is an error, not a list.
    if (!res.ok) throw new Error(`elections ${res.status}`);
    const data: unknown = await res.json();
    if (!Array.isArray(data)) throw new Error("elections: not a list");
    return {
      ok: true,
      elections: data as Election[],
    };
  } catch {
    const ui = await getUi();
    return {
      ok: false,
      error: ui.fetchElectionsFail,
    };
  }
}