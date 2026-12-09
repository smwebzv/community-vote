"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui";
import { ROW_BUTTON } from "@/components/admin/panel";
import { getInvoicePdf } from "@/app/actions/billing/actions";
import { useI18n } from "@/components/i18n/language-provider";

export function InvoiceDownload({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);
  const { t } = useI18n();

  return (
    <Button
      type="button"
      variant="outline"
      className={ROW_BUTTON}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          setError(false);
          const r = await getInvoicePdf(id);
          if (r.ok) window.open(r.url, "_blank", "noopener,noreferrer");
          else setError(true);
        })
      }
    >
      {pending ? t.billing.opening : error ? t.billing.tryAgain : t.billing.download}
    </Button>
  );
}
