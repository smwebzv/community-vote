"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { parseLocale } from "@/lib/i18n/config";
import { LOCALE_COOKIE } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
type registerData = {
  name: string;
  email: string;
  password: string;
  locale?: string;
  communityTitle?: string;
  communityId?: string;
};

/** What the form needs back: field errors and what was typed (never stored). */
export type RegisterState = {
  errors?: Partial<
    Record<"name" | "email" | "password" | "communityTitle" | "communityId", string[]>
  >;
  fields?: Partial<
    Record<
      "name" | "email" | "password" | "communityTitle" | "communityId",
      string
    >
  >;
};

/** The API's message as one string (ValidationPipe sends a list), or null. */
const apiMessage = (message: unknown): string | null => {
  if (typeof message === "string" && message) return message;
  if (Array.isArray(message) && message.length) return message.join(" ");
  return null;
};

/** Form values arrive as File | string | null; the form only ever shows strings. */
const text = (value: FormDataEntryValue | null | undefined): string =>
  typeof value === "string" ? value : "";

export async function registerUser(
  _: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const t = getMessages(await getRequestLocale());
  const ui = t.ui;
  const registerUserSchema = z.object({
    name: z.string().min(1, ui.nameRequired),
    email: z.email(ui.invalidEmail),
    password: z.string().min(8, ui.passwordMin),
  });
  const name = formData.get("name");
  const email = formData.get("email");
  const password = formData.get("password");
  const communityTitle = formData.get("communityTitle") as string;
  const communityId = formData.get("communityId") as string;
  const communityType = formData.get("communityType") as string;

  const validatedFields = registerUserSchema.safeParse({
    name,
    email,
    password,
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      fields: {
        name: text(name),
        email: text(email),
        password: text(password),
        communityTitle: communityTitle,
        communityId: communityId,
      },
    };
  }
  const locale = parseLocale(
    formData.get("locale") ?? (await cookies()).get(LOCALE_COOKIE)?.value,
  );
  const payload: registerData = {
    name: validatedFields.data.name,
    email: validatedFields.data.email,
    password: validatedFields.data.password,
    locale,
  };

  if (communityType === "new") {
    if (!communityTitle) {
      return {
        errors: {
          communityTitle: [t.my.nameRequired],
        },
        fields: {
          communityTitle: communityTitle,
          name: text(name),
          email: text(email),
          password: text(password),
        },
      };
    }
    payload.communityTitle = communityTitle;
  } else {
    if (!communityId) {
      return {
        errors: {
          communityId: [t.my.selectRequired],
        },
        fields: {
          communityId: communityId,
          name: text(name),
          email: text(email),
          password: text(password),
        },
      };
    }
    payload.communityId = communityId;
  }

  let response: Response;
  try {
    response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    // API down: keep what was typed and say so.
    return {
      errors: { email: [t.billing.serverUnreachable] },
      fields: payload,
    };
  }

  if (!response.ok) {
    // A proxy error page is HTML, not JSON; validation errors send an array.
    const data = await response.json().catch(() => ({}));
    return {
      errors: {
        email: [apiMessage(data?.message) ?? t.billing.genericError],
      },
      fields: payload,
    };
  }

  // Not logged in yet: send them to the login screen with a confirmation.
  const params = new URLSearchParams({ registered: "1" });
  if (payload.communityId) params.set("communityId", payload.communityId);
  redirect(`/login?${params.toString()}`);
}
