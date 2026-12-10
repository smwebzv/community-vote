/**
 * Error codes the site acts on (it shows its own message for each). The API
 * declares each of these through this type, so renaming one on either side
 * fails to build. Other codes may come; the site treats them as a failure
 * and shows the message.
 */
export type ApiErrorCode =
  | "EMAIL_NOT_CONFIRMED"
  | "EMAIL_CONFIRM_INVALID"
  | "PASSWORD_RESET_INVALID"
  | "PASSWORD_RESET_FAILED"
  | "PASSWORD_TOO_LONG"
  | "PLAN_LIMIT_VOTERS"
  | "PLAN_LIMIT_ELECTIONS"
  | "PLAN_LIMIT_RUNNING_VOTE"
  | "ACCOUNT_DELETE_SUBSCRIPTION"
  | "ACCOUNT_DELETE_SOLE_ADMIN"
  | "AI_DRAFT_LIMIT";

/** An error the API raises with a code: what it sends as the body. */
export type AppError = {
  code: string;
  message: string;
};

/**
 * An error body as the site reads it. `message` is a list when the API's
 * validation rejects several fields.
 */
export type ApiErrorBody = {
  code?: ApiErrorCode;
  message?: string | string[];
};
