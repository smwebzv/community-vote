"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  LOCALE_COOKIE,
  parseLocale,
  type Locale,
} from "@/lib/i18n/config";

export async function setLocaleAction(next: string): Promise<Locale> {
  const locale = parseLocale(next);
  const store = await cookies();
  store.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  const token = store.get("access_token")?.value;
  if (token) {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/me/locale`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ locale }),
    }).catch(() => undefined);

    const raw = store.get("user")?.value;
    if (raw) {
      try {
        const user = JSON.parse(raw) as Record<string, unknown>;
        store.set("user", JSON.stringify({ ...user, locale }), {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 30,
        });
      } catch {
        /* ignore bad cookie */
      }
    }
  }

  revalidatePath("/", "layout");
  return locale;
}

export async function applyUserLocale(locale: unknown) {
  const store = await cookies();
  store.set(LOCALE_COOKIE, parseLocale(locale), {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}
