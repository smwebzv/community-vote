"use server";

import type { ApiErrorBody } from "@community-vote/shared";import { z } from "zod";
import { redirect } from "next/navigation";
import { applyUserLocale } from "@/app/actions/user/locale/actions";
import { setAuthCookies } from "@/lib/server/auth";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
import { apiPath, isSafeId } from "@/lib/api-path";
import { safeNextPath } from "@/lib/redirects";

export type LoginDataResponse = {
  errors?: { email?: string[]; password?: string[] };
  /** On an error `user` only echoes what was typed into the form. */
  values?: {
    user: { email?: string; password?: string } | null;
    accessToken: string;
    refreshToken: string;
  };
  message?: string;
  /** Set when the account exists but the email isn't confirmed yet. */
  unconfirmedEmail?: string;
};

export async function loginUser(
  _: LoginDataResponse,
  formData: FormData,
): Promise<LoginDataResponse> {
  const t = getMessages(await getRequestLocale());
  const ui = t.ui;
  const loginUserSchema = z.object({
    email: z.email({ message: ui.invalidEmail }),
    password: z
      .string({ message: ui.passwordRequired })
      .min(8, { message: ui.passwordMin })
      .max(100, { message: ui.passwordMax }),
  });
  const email = formData.get("email");
  const password = formData.get("password");
  // What the user typed, kept so the form is not wiped on an error.
  const typedUser = {
    email: typeof email === "string" ? email : "",
    password: typeof password === "string" ? password : "",
  };
  const role = formData?.get("role") ?? 'VOTER';
  const validatedFields = loginUserSchema.safeParse({
    email,
    password,
  });

  if (!validatedFields.success) {
    // Keep what the user typed so the form is not wiped on validation errors.
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      values: {
        user: typedUser,
        accessToken: "",
        refreshToken: "",
      },
    };
  }
  let response: Response;

  try {
    response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: validatedFields.data.email,
        password: validatedFields.data.password,
      }),
    });
  } catch {
    // Server unreachable: keep the typed values and say so.
    return {
      errors: { email: [t.billing.serverUnreachable] },
      values: {
        user: typedUser,
        accessToken: "",
        refreshToken: "",
      },
    };
  }


  if (!response.ok) {
    const body: ApiErrorBody = await response.json().catch(() => ({}));
    const typed = { user: typedUser, accessToken: "", refreshToken: "" };

    if (body?.code === "EMAIL_NOT_CONFIRMED") {
      return {
        unconfirmedEmail: validatedFields.data.email,
        values: typed,
      };
    }

    return {
      errors: {
        email: [ui.invalidLogin],
        password: [ui.invalidLogin],
      },
      values: typed,
    };
  }

  const data = await response.json();

  await setAuthCookies(data.accessToken, data.refreshToken, data.user);
  await applyUserLocale(data.user?.locale);

  const communityId = String(formData.get("communityId") ?? "").trim();
  // The id comes from the ?communityId= of the login link: only a plain id
  // may go into the path, or a crafted link could make this POST hit any
  // endpoint with the fresh token (e.g. "../billing/cancel?").
  if (isSafeId(communityId) && data.accessToken) {
    await fetch(
      process.env.NEXT_PUBLIC_API_URL + apiPath`/community/${communityId}/join`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.accessToken}`,
        },
      },
    );
  }

  const next = safeNextPath(formData.get("next"));
  if (next) redirect(next);

  redirect(role === "ADMIN" ? "/my-communities" : data.user.status === 'PENDING' ? "/pending" : "/my-communities");
}