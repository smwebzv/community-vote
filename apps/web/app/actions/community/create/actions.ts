"use server";

import { apiFetch } from "@/lib/api";
import { getRequestLocale } from "@/lib/i18n/locale";
import { getMessages } from "@/lib/i18n/messages";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export type CreateCommunityState = {
  errors?: {
    title?: string[];
    message?: string;
  };
  message?: string;
  values?: {
    title: string;
  };
};

export async function createCommunity(
  _: CreateCommunityState,
  formData: FormData,
): Promise<CreateCommunityState> {
  const t = getMessages(await getRequestLocale()).my;
  const title = String(formData.get("title") ?? "").trim();

  const validated = z
    .object({ title: z.string().min(1, t.nameRequired) })
    .safeParse({ title });
  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      values: { title },
    };
  }

  try {
    const response = await apiFetch("/community", {
      method: "POST",
      body: JSON.stringify({ title: validated.data.title }),
    });

    if (!response.ok) {
      return {
        errors: { message: t.createFailed },
        values: { title },
      };
    }

    revalidatePath("/my-communities");
    return { message: t.created };
  } catch {
    return {
      errors: { message: t.createFailed },
      values: { title },
    };
  }
}
