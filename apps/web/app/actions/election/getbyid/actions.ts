"use server";
import { apiFetch } from "@/lib/api";
import { cookies } from "next/headers";
import { refreshAccessToken } from "../../user/refresh-token/actions";
import { getUi } from "@/lib/i18n/server-ui";
import { apiPath } from "@/lib/api-path";

export async function getElectionById(id: string, communityId:string) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  const response = await apiFetch(apiPath`/elections/${communityId}/${id}`);
    
  if (!response.ok) {
    return {
      error: (await getUi()).fetchElectionFail
    };
  }
  const data = await response.json();
  return data;
}