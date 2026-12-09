import type { ApiErrorCode, VotePassSize } from "@community-vote/shared";

export type PlanLimit = {
  upgrade: boolean;
  message: string;
  /** PLAN_LIMIT_VOTERS, PLAN_LIMIT_ELECTIONS or PLAN_LIMIT_RUNNING_VOTE. */
  code?: ApiErrorCode;
  plan?: string;
  activeElections?: number;
  /** Voters the vote has, and how many the plan covers. */
  voters?: number;
  cap?: number;
  /** Size of the vote pass that would cover it; null when none does. */
  votePass?: VotePassSize | null;
  /** Title of the running vote that is full (approving members). */
  title?: string;
};

export function readPlanLimit(body: unknown, fallback?: string): PlanLimit {
  const rec =
    body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const nested =
    rec.message && typeof rec.message === "object"
      ? (rec.message as Record<string, unknown>)
      : rec;
  const pick = (key: string) => nested[key] ?? rec[key];
  const num = (key: string) => {
    const value = pick(key);
    return typeof value === "number" ? value : undefined;
  };
  const str = (key: string) => {
    const value = pick(key);
    return typeof value === "string" ? value : undefined;
  };
  const code = String(pick("code") ?? "");
  const message =
    typeof nested.message === "string"
      ? nested.message
      : typeof rec.message === "string"
        ? rec.message
        : fallback ?? "This action is not available on your current plan.";
  const pass = pick("votePass");

  return {
    upgrade: code.startsWith("PLAN_LIMIT"),
    message,
    code: (code || undefined) as ApiErrorCode | undefined,
    plan: str("plan"),
    activeElections: num("activeElections"),
    voters: num("voters"),
    cap: num("cap"),
    votePass: pass === 50 || pass === 250 ? pass : null,
    title: str("title"),
  };
}
