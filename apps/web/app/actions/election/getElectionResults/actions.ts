import { apiFetch } from "@/lib/api";
import { getUi } from "@/lib/i18n/server-ui";
import { apiPath } from "@/lib/api-path";

export async function getElectionResultsById(id: string) {
  const response = await apiFetch(apiPath`/admin/elections/${id}/results`);

  if (!response.ok) {
    return {
      error: (await getUi()).fetchResultsFail,
    };
  }
  const data = await response.json();
  return data;
}