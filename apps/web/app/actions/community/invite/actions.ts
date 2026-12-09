"use server";

import { apiFetch } from "@/lib/api";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
import { apiPath } from "@/lib/api-path";

export type InviteResult = {
  ok: boolean;
  /** Top level problem (not an admin, server down, nothing typed...). */
  error?: string;
  sent?: string[];
  failed?: { email: string; reason: string }[];
};

export async function inviteMembersByEmail(
  communityId: string,
  emails: string,
): Promise<InviteResult> {
  const t = getMessages(await getRequestLocale());
  const ui = t.ui;
  if (!emails.trim()) {
    return { ok: false, error: ui.enterEmail };
  }

  try {
    const response = await apiFetch(
      apiPath`/admin/communities/${communityId}/invite`,
      { method: "POST", body: JSON.stringify({ emails }) },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = Array.isArray(data.errors)
        ? data.errors[0]
        : data.message;
      return {
        ok: false,
        error: message || ui.inviteFail,
      };
    }

    return { ok: true, sent: data.sent ?? [], failed: data.failed ?? [] };
  } catch {
    return { ok: false, error: t.billing.serverUnreachable };
  }
}
