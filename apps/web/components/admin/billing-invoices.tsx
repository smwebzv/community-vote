"use client";

import { Badge } from "@/components/ui";
import { InvoiceDownload } from "@/components/admin/invoice-download";
import { AdminPanel, PanelEmpty, ROW, ROWS } from "@/components/admin/panel";
import { useI18n } from "@/components/i18n/language-provider";
import type { Messages } from "@/lib/i18n/messages";

export type Invoice = {
  id: string;
  number: string;
  date: string;
  amount: string;
  status: string;
};

/** An invoice's status as a word, and the colour of its dot. */
function invoiceStatus(status: string, B: Messages["billing"]) {
  const key = status.toLowerCase();
  if (key === "paid" || key === "completed") return { label: B.statusPaid, tone: "green" as const };
  if (key === "open") return { label: B.statusOpen, tone: "yellow" as const };
  if (key === "draft") return { label: B.statusDraft, tone: "default" as const };
  return { label: status, tone: "default" as const };
}

/** The account's invoices as rows of a panel: number, date, amount, status. */
export function BillingInvoices({ invoices }: { invoices: Invoice[] }) {
  const { locale, t } = useI18n();
  const B = t.billing;
  const date = new Intl.DateTimeFormat(locale === "el" ? "el-CY" : "en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  });

  return (
    <AdminPanel className="mt-6" title={B.invoices}>
      {invoices.length === 0 ? (
        <PanelEmpty title={B.noInvoices} body={B.noInvoicesBody} />
      ) : (
        <ul className={ROWS}>
          {invoices.map((invoice) => {
            const status = invoiceStatus(invoice.status, B);
            return (
              <li
                key={invoice.id}
                className={`flex flex-wrap items-center gap-x-5 gap-y-2 ${ROW}`}
              >
                <p className="min-w-[7.5rem] font-semibold tabular-nums text-ink">
                  {invoice.number}
                </p>
                <p className="flex-1 text-sm tabular-nums text-slate-500">
                  {date.format(new Date(invoice.date))}
                </p>
                <p className="font-semibold tabular-nums text-ink">{invoice.amount}</p>
                <Badge tone={status.tone}>{status.label}</Badge>
                <InvoiceDownload id={invoice.id} />
              </li>
            );
          })}
        </ul>
      )}
    </AdminPanel>
  );
}
