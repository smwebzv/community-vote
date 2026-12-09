"use server";

import type { ApiErrorBody } from "@community-vote/shared";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

type ConfirmType = "signup" | "magiclink";

export async function confirmEmail(
  token: string,
  type: ConfirmType,
): Promise<{ ok: boolean; message?: string }> {
  const t = getMessages(await getRequestLocale());
  const ui = t.ui;
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/confirm-email`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, type }),
        cache: "no-store",
      },
    );
    if (res.ok) return { ok: true };
    const data: ApiErrorBody = await res.json().catch(() => ({}));
    return {
      ok: false,
      message:
        data?.code === "EMAIL_CONFIRM_INVALID"
          ? ui.confirmInvalid
          : ui.confirmFail,
    };
  } catch {
    return { ok: false, message: t.billing.serverUnreachable };
  }
}

export async function resendConfirmation(
  email: string,
): Promise<{ ok: boolean }> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/resend-confirmation`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
        cache: "no-store",
      },
    );
    return { ok: res.ok };
  } catch {
    return { ok: false };
  }
}
