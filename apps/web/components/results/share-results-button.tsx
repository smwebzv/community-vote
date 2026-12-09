"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { useI18n } from "@/components/i18n/language-provider";

export function ShareResultsButton({
  path,
  label,
}: {
  path?: string;
  label?: string;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const text = label ?? t.ui.copyLink;

  const copy = async () => {
    const url =
      path && path.startsWith("http")
        ? path
        : `${window.location.origin}${path ?? window.location.pathname}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t.ui.copyResultsPrompt, url);
    }
  };

  return (
    <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={copy}>
      {copied ? t.ui.linkCopied : text}
    </Button>
  );
}
