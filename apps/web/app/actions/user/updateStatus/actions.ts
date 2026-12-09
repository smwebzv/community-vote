"use server";

import { apiFetch } from "@/lib/api";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";
import { getUi } from "@/lib/i18n/server-ui";
import { apiPath } from "@/lib/api-path";
import { fill } from "@/lib/i18n/ui";
import { readPlanLimit } from "@/lib/plan-limit";

export type submitUserStatusInitialState = {
  success: boolean,
  message: string,
  /** Refused because of the plan limits: offer an upgrade. */
  upgrade?: boolean,
};

export type UpdateUserStatusResult = submitUserStatusInitialState & {
  errors?: Record<string, string[] | undefined>;
  values?: Record<string, FormDataEntryValue | null>;
};

export async function updateUserStatus(
  prevState: submitUserStatusInitialState,
  formData: FormData,
): Promise<UpdateUserStatusResult> {
    const ui = await getUi();
    const updateUserStatusSchema = z.object({
    userId: z.string().min(1, ui.voterIdRequired),
     status: z.enum(["APPROVED", "REJECTED"]),
})

    const userId = formData.get("userId");
    const status = formData.get("action");
    const communityId = formData.get("communityId") as string;


    const validatedFields = updateUserStatusSchema.safeParse({
        userId,
        status
    })

    if (!validatedFields.success) {
        return {
        success: false,
        message: "",
        errors: validatedFields.error.flatten().fieldErrors,
        values: { userId, status },
        };
    }



    const res = await apiFetch(apiPath`/admin/communities/${communityId}/status`, {
      method: "PUT",
      body: JSON.stringify({
        userId:userId,
        status:status,
      }),
    });

    
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const limit = readPlanLimit(body);
      return {
        success: false,
        // A scheduled or open vote is full: say which, in the user's language.
        message:
          limit.code === "PLAN_LIMIT_RUNNING_VOTE"
            ? fill(ui.runningVoteFull, {
                title: limit.title ?? "",
                voters: limit.voters ?? "",
              })
            : typeof body?.message === "string"
              ? body.message
              : ui.memberUpdateFail,
        upgrade: limit.upgrade,
      };
    }

    revalidatePath(`/admin/${communityId}`, "layout");
    revalidatePath("/my-communities");
    revalidatePath("/community");
    return { success: true, message: "" };

}