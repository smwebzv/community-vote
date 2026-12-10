"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  deleteMyAccount,
  type DeleteAccountState,
} from "@/app/actions/account/actions";
import { Button, Input } from "@/components/ui";
import type { AccountCopy } from "@/lib/i18n/account";
import { fill } from "@/lib/i18n/ui";
import { useBillingHref } from "@/lib/use-billing-href";

const initialState: DeleteAccountState = {};

function Refusal({
  state,
  copy,
}: {
  state: DeleteAccountState;
  copy: AccountCopy;
}) {
  const billingHref = useBillingHref();
  if (state.reason === "subscription") {
    return (
      <>
        {copy.blockedSubscription}{" "}
        <Link
          href={billingHref}
          className="font-semibold underline underline-offset-2"
        >
          {copy.goBilling}
        </Link>
      </>
    );
  }
  if (state.reason === "admin") {
    return (
      <>
        {fill(copy.blockedAdmin, { title: state.communityTitle ?? "" })}{" "}
        {state.communityId ? (
          <Link
            href={`/admin/${state.communityId}/users`}
            className="font-semibold underline underline-offset-2"
          >
            {copy.goMembers}
          </Link>
        ) : null}
      </>
    );
  }
  return <>{copy.deleteFail}</>;
}

export function DeleteAccountForm({ copy }: { copy: AccountCopy }) {
  const [state, formAction, pending] = useActionState(
    deleteMyAccount,
    initialState,
  );
  const blocked = state.reason && state.reason !== "mismatch";

  return (
    <form action={formAction} className="mt-5 max-w-md space-y-4">
      <Input
        label={copy.deleteConfirm}
        name="email"
        type="email"
        placeholder="you@example.com"
        defaultValue={state.email}
        errors={state.reason === "mismatch" ? [copy.emailMismatch] : undefined}
        autoComplete="off"
      />
      {blocked ? (
        <p
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900"
        >
          <Refusal state={state} copy={copy} />
        </p>
      ) : null}
      <Button type="submit" variant="danger" disabled={pending}>
        {pending ? copy.deleting : copy.deleteButton}
      </Button>
    </form>
  );
}
