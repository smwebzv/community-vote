"use server";

import { apiFetch } from "@/lib/api";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { readWindow, windowErrors } from "@/lib/election-dates";
import { getUi } from "@/lib/i18n/server-ui";
import { apiPath } from "@/lib/api-path";
import { readPlanLimit, type PlanLimit } from "@/lib/plan-limit";

type CandidateInput = { name: string; shortBio?: string; whyElectMe?: string };

export type UpdateElectionState = {
  success?: boolean;
  message?: string;
  /** The plan does not cover the vote: offer paying once or a plan. */
  upgrade?: boolean;
  limit?: PlanLimit;
  errors?: {
    title?: string[];
    description?: string[];
    startDate?: string[];
    endDate?: string[];
    candidates?: string[];
  };
  values?: {
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    candidates: CandidateInput[];
  };
};

export async function updateElection(
  prevState: UpdateElectionState,
  formData: FormData,
): Promise<UpdateElectionState> {
  const ui = await getUi();
  const candidateSchema = z.object({
    name: z.string().min(1, ui.candidateNameRequired),
    shortBio: z.string().optional(),
    whyElectMe: z.string().optional(),
  });
  const updateElectionSchema = z.object({
    title: z.string().min(1, ui.electionTitleRequired),
    description: z.string().optional(),
    startDate: z.string().min(1, ui.startRequired),
    endDate: z.string().min(1, ui.endRequired),
    candidates: z
      .array(candidateSchema)
      .min(2, ui.minTwoOptions),
    questions: z
      .array(
        z.object({
          title: z.string().optional(),
          candidates: z.array(candidateSchema).min(2),
        }),
      )
      .optional(),
  });
  const electionId = formData.get("electionId") as string;

  const title = String(formData.get("title") || "");
  const description = String(formData.get("description") || "");
  const { startDate, endDate } = readWindow(formData);
  const communityId = String(formData.get("communityId") || "");
  const candidates = JSON.parse(
    (formData.get("candidates") as string) || "[]",
  );
  const questions = JSON.parse(
    (formData.get("questions") as string) || "null",
  );

  const validatedFields = updateElectionSchema.safeParse({
    title,
    description,
    startDate,
    endDate,
    candidates,
    questions: Array.isArray(questions) ? questions : undefined,
  });

  if (!validatedFields.success) {
    return {
      success: false,
      errors: validatedFields.error.flatten().fieldErrors,
      values: {
        title,
        description,
        startDate,
        endDate,
        candidates,
      },
    };
  }

  const badWindow = windowErrors(startDate, endDate, ui);
  if (badWindow) {
    return {
      success: false,
      errors: badWindow,
      values: { title, description, startDate, endDate, candidates },
    };
  }

  const res = await apiFetch(apiPath`/admin/communities/${communityId}/election/${electionId}`, {
    method: "PUT",
    body: JSON.stringify({
      title,
      description,
      startDate,
      endDate,
      candidates,
      questions: validatedFields.data.questions,
      status: "DRAFT",
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const limit = readPlanLimit(data, ui.planLimitFallback);
    if (limit.upgrade) {
      return {
        success: false,
        upgrade: true,
        limit,
        values: { title, description, startDate, endDate, candidates },
      };
    }

    return {
      success: false,
      message: typeof data.message === "string" ? data.message : ui.updateFailed,
      values: {
        title,
        description,
        startDate,
        endDate,
        candidates,
      },
    };
  }

  revalidateTag("elections", "max");
  revalidatePath(`/admin/${communityId}`, "layout");
  revalidatePath(`/community/${communityId}`);

  return {
    success: true,
    message: ui.updatedOk,
  };
}