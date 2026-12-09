"use server";

import { apiFetch } from "@/lib/api";
import { Election, ElectionStatus } from "@/lib/types";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { readWindow, windowErrors } from "@/lib/election-dates";
import { readPlanLimit, type PlanLimit } from "@/lib/plan-limit";
import { getUi } from "@/lib/i18n/server-ui";
import { apiPath } from "@/lib/api-path";

type CandidateInput = { name: string; shortBio?: string; whyElectMe?: string };

export type AddElectionState = {
  errors?: {
    title?: string[];
    candidates?: string[];
    description?: string[];
    message?: string;
    startDate?: string[];
    endDate?: string[];
  };
  message?: string;
  /** The backend refused because of the plan limits: offer an upgrade. */
  upgrade?: boolean;
  plan?: string;
  activeElections?: number;
  /** Everything the API said about the limit (voters, pass that would cover it). */
  limit?: PlanLimit;
  values?: {
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    candidates: CandidateInput[];
  };
};

function parseQuestions(
  raw: FormDataEntryValue | null,
  title: string,
  candidates: { name: string; shortBio?: string; whyElectMe?: string }[],
) {
  const parsed = parseCandidates(raw);
  if (!parsed.length) return [{ title, candidates }];
  return parsed.map((question) => ({
    title:
      typeof question.title === "string" && question.title.trim()
        ? question.title.trim()
        : title,
    candidates: Array.isArray(question.candidates) ? question.candidates : [],
  }));
}

function parseCandidates(raw: FormDataEntryValue | null) {
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function addElection(
  _: AddElectionState,
  formData: FormData,
): Promise<AddElectionState> {
  const ui = await getUi();
  const candidateSchema = z.object({
    name: z.string().min(1, ui.candidateNameRequired),
    shortBio: z.string().optional(),
    whyElectMe: z.string().optional(),
  });
  const addElectionSchema = z.object({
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
          candidates: z
            .array(candidateSchema)
            .min(2, ui.eachQuestionTwo),
        }),
      )
      .min(1)
      .optional(),
  });
  const title = String(formData.get("title") ?? "");
  const candidates = parseCandidates(formData.get("candidates"));
  const questions = parseQuestions(formData.get("questions"), title, candidates);
  const description = String(formData.get("description") ?? "");
  if (
    questions.some(
      (question) =>
        (question.candidates ?? []).filter(
          (option: { name?: string }) => option?.name?.trim(),
        )
          .length < 2,
    )
  ) {
    return {
      errors: {
        candidates: [ui.eachQuestionTwo],
      },
      values: { title, candidates, description, startDate: "", endDate: "" },
    };
  }
  const { startDate, endDate } = readWindow(formData);
  const communityId = String(formData.get("communityId") ?? "");

  const validatedFields = addElectionSchema.safeParse({
    title,
    candidates: questions[0]?.candidates ?? candidates,
    questions,
    description,
    startDate,
    endDate,
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      values: { title, candidates, description, startDate, endDate },
    };
  }

  const badWindow = windowErrors(startDate, endDate, ui);
  if (badWindow) {
    return {
      errors: badWindow,
      values: { title, candidates, description, startDate, endDate },
    };
  }

  // The backend derives the real status from the dates again; this is only
  // what we tell it, so a vote starting later is never sent as LIVE.
  const status = calculateStatusBasedOnDates(startDate, endDate);

  let res: Response;
  try {
    res = await apiFetch(apiPath`/admin/communities/${communityId}/elections`, {
      method: "POST",
      body: JSON.stringify({ ...validatedFields.data, status }),
    });
  } catch {
    return {
      errors: { message: ui.addElectionFailed },
      values: { title, candidates, description, startDate, endDate },
    };
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const limit = readPlanLimit(body, ui.planLimitFallback);
    return {
      errors: limit.upgrade ? undefined : { message: limit.message },
      upgrade: limit.upgrade,
      plan: limit.plan,
      activeElections: limit.activeElections,
      limit: limit.upgrade ? limit : undefined,
      values: { title, candidates, description, startDate, endDate },
    };
  }

  revalidateTag("elections", "max");
  revalidatePath(`/admin/${communityId}`, "layout");
  revalidatePath(`/community/${communityId}`);

  return {
    message:
      status === "DRAFT"
        ? ui.electionScheduled
        : status === "CLOSED"
          ? ui.electionSavedClosed
          : ui.electionLive,
    values: { title, candidates, description, startDate, endDate },
  };
}

function calculateStatusBasedOnDates(
  startDate: string,
  endDate: string,
): ElectionStatus {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (now < start) {
    return "DRAFT";
  }
  if (now > end) {
    return "CLOSED";
  }
  return "LIVE";
}
