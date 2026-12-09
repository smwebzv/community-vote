"use client";

import { createContext, useContext, useEffect, useState, useTransition } from "react";
import { setLocaleAction } from "@/app/actions/user/locale/actions";
import type { Locale } from "@/lib/i18n/config";
import { getMessages, type Messages } from "@/lib/i18n/messages";

type I18nValue = {
  locale: Locale;
  t: Messages;
  setLocale: (locale: Locale) => void;
  pending: boolean;
};

const I18nContext = createContext<I18nValue | null>(null);

export function LanguageProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const [current, setCurrent] = useState<Locale>(locale);
  const [pending, startTransition] = useTransition();
  const t = getMessages(current);

  useEffect(() => {
    setCurrent(locale);
  }, [locale]);

  const setLocale = (next: Locale) => {
    if (next === current) return;
    setCurrent(next);
    startTransition(async () => {
      await setLocaleAction(next);
    });
  };

  return (
    <I18nContext.Provider value={{ locale: current, t, setLocale, pending }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) {
    return {
      locale: "en" as Locale,
      t: getMessages("en"),
      setLocale: () => undefined,
      pending: false,
    };
  }
  return value;
}
