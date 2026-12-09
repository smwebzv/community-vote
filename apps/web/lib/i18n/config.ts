import type { Locale } from "@community-vote/shared";

export const LOCALES = ["en", "el"] as const satisfies readonly Locale[];
export type { Locale };

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "cv_locale";

export const LOCALE_OPTIONS: {
  code: Locale;
  label: string;
  native: string;
}[] = [
  { code: "en", label: "English", native: "English" },
  { code: "el", label: "Greek (Cyprus)", native: "Ελληνικά · Κύπρος" },
];

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "el";
}

export function parseLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function localeTag(locale: Locale) {
  return locale === "el" ? "el-CY" : "en-GB";
}
