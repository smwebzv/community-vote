"use server";

import { apiFetch } from "@/lib/api";
import { getRequestLocale } from "@/lib/i18n/locale";
import { getMessages } from "@/lib/i18n/messages";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { apiPath } from "@/lib/api-path";

export type JoinCommunityState = {
  errors?: {
    communityId?: string[];
    message?: string;
  };
  message?: string;
  values?: {
    communityId: string;
  };
};

export async function joinCommunity(
  _: JoinCommunityState,
  formData: FormData,
): Promise<JoinCommunityState> {
  const t = getMessages(await getRequestLocale()).my;
  const communityId = String(formData.get("communityId") ?? "").trim();

  const validated = z
    .object({ communityId: z.string().min(1, t.selectRequired) })
    .safeParse({ communityId });
  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      values: { communityId },
    };
  }

  try {
    const response = await apiFetch(apiPath`/community/${communityId}/join`, {
      method: "POST",
    });

    if (!response.ok) {
      return {
        errors: { message: t.joinFailed },
        values: { communityId },
      };
    }

    revalidatePath("/my-communities");
    return { message: t.joinRequested };
  } catch {
    return {
      errors: { message: t.joinFailed },
      values: { communityId },
    };
  }
}
