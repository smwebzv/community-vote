"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { useI18n } from "@/components/i18n/language-provider";
import { decideConsent } from "@/app/actions/oauth/actions";

/** Allow / Deny. Either way the browser then goes back to the app. */
export function ConsentForm({ authorizationId }: { authorizationId: string }) {
  const { t } = useI18n();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function decide(action: "approve" | "deny") {
    setPending(true);
    setFailed(false);
    const { redirectUrl } = await decideConsent(authorizationId, action);
    if (redirectUrl) {
      // Stays "pending" while the browser leaves for the app.
      window.location.assign(redirectUrl);
      return;
    }
    setPending(false);
    setFailed(true);
  }

  return (
    <div className="mt-7">
      {failed ? (
        <p
          role="alert"
          className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {t.auth.consentFailed}
        </p>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          variant="accent"
          className="flex-1 py-3.5"
          disabled={pending}
          onClick={() => decide("approve")}
        >
          {t.auth.consentAllow}
        </Button>
        <Button
          variant="outline"
          className="flex-1 py-3.5"
          disabled={pending}
          onClick={() => decide("deny")}
        >
          {t.auth.consentDeny}
        </Button>
      </div>
    </div>
  );
}
