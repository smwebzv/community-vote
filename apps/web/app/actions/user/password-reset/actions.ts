"use server";

import type { ApiErrorBody } from "@community-vote/shared";
import { z } from "zod";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export type ForgotPasswordState = {
  /** The address the link was requested for, once the request went out. */
  sentTo?: string;
  email?: string;
  errors?: { email?: string[] };
};

export async function requestPasswordReset(
  _: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const t = getMessages(await getRequestLocale());
  const raw = formData.get("email");
  const email = typeof raw === "string" ? raw.trim() : "";

  const parsed = z.email({ message: t.ui.invalidEmail }).safeParse(email);
  if (!parsed.success) {
    return { email, errors: { email: [t.ui.invalidEmail] } };
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: parsed.data }),
        cache: "no-store",
      },
    );
    // The API answers the same for every address; only a broken request
    // (rate limit, server error) is worth telling the user about.
    if (!res.ok) {
      return { email, errors: { email: [t.billing.serverUnreachable] } };
    }
  } catch {
    return { email, errors: { email: [t.billing.serverUnreachable] } };
  }

  return { sentTo: parsed.data };
}

export type ResetPasswordState = {
  done?: boolean;
  /** The link itself is bad: show a way to ask for a new one. */
  linkInvalid?: boolean;
  message?: string;
  errors?: { password?: string[]; confirm?: string[] };
};

/** Supabase (bcrypt) takes at most 72 bytes. */
const MAX_PASSWORD_BYTES = 72;

export async function resetPassword(
  _: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const t = getMessages(await getRequestLocale());
  const ui = t.ui;
  const token = String(formData.get("token") ?? "");
  if (!token) return { linkInvalid: true, message: ui.resetIncomplete };

  const schema = z
    .object({
      password: z
        .string({ message: ui.passwordRequired })
        .min(8, { message: ui.passwordMin })
        .refine(
          (p) => new TextEncoder().encode(p).length <= MAX_PASSWORD_BYTES,
          { message: ui.passwordTooLong },
        ),
      confirm: z.string(),
    })
    .refine((v) => v.password === v.confirm, {
      message: ui.resetMismatch,
      path: ["confirm"],
    });

  const parsed = schema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: parsed.data.password }),
        cache: "no-store",
      },
    );
    if (res.ok) return { done: true };

    const data: ApiErrorBody = await res.json().catch(() => ({}));
    if (data?.code === "PASSWORD_RESET_INVALID") {
      return { linkInvalid: true, message: ui.resetInvalid };
    }
    if (data?.code === "PASSWORD_TOO_LONG") {
      return { errors: { password: [ui.passwordTooLong] } };
    }
    if (data?.code === "PASSWORD_RESET_FAILED") {
      // The link was used up on the way; a new one is the only way forward.
      return { linkInvalid: true, message: ui.resetFail };
    }
    // Rate limit or server error before the link was used: retrying is fine.
    return { message: t.billing.serverUnreachable };
  } catch {
    return { message: t.billing.serverUnreachable };
  }
}
