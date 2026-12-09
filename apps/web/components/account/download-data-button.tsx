"use client";

import { useState, useTransition } from "react";
import { Download } from "lucide-react";
import { exportMyData } from "@/app/actions/account/actions";
import { Button } from "@/components/ui";
import type { AccountCopy } from "@/lib/i18n/account";

/** Fetches the user's data on the server and saves it as a JSON file. */
export function DownloadDataButton({ copy }: { copy: AccountCopy }) {
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  const download = () =>
    startTransition(async () => {
      setFailed(false);
      const result = await exportMyData();
      if (!result.ok) {
        setFailed(true);
        return;
      }
      const url = URL.createObjectURL(
        new Blob([result.json], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `community-vote-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        onClick={download}
        disabled={pending}
        className="inline-flex items-center gap-2"
      >
        <Download aria-hidden className="h-4 w-4" />
        {pending ? copy.preparing : copy.download}
      </Button>
      {failed ? (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {copy.downloadFail}
        </p>
      ) : null}
    </div>
  );
}
