"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Badge, Button } from "@/components/ui";
import {
  updateUserStatus,
  type UpdateUserStatusResult,
} from "@/app/actions/user/updateStatus/actions";
import { useParams } from "next/navigation";
import { useI18n } from "@/components/i18n/language-provider";
import { memberStatusLabel } from "@/lib/i18n/ui";
import { useBillingHref } from "@/lib/use-billing-href";
import { PromoteMemberButton } from "@/components/admin/promote-member-button";
import { Initials, PanelEmpty, ROW, ROW_BUTTON, ROWS } from "@/components/admin/panel";

type User = {
  id: string;
  name: string;
  email: string;
  memberStatus: string;
  communityId?: string;
  communityTitle?: string;
};

type PendingUsersProps = {
  users: User[];
  status: string;
  communityId?: string;
  emptyLabel?: string;
  /** Offer "Make admin" on approved members (the members page). */
  promote?: boolean;
};

const initialState: UpdateUserStatusResult = {
  success: false,
  message: "",
};

function statusTone(status: string): "default" | "green" | "yellow" | "red" {
  if (status === "APPROVED") return "green";
  if (status === "PENDING") return "yellow";
  if (status === "REJECTED") return "red";
  return "default";
}

export function PendingUsersList({
  users,
  communityId: communityIdProp,
  emptyLabel,
  promote = false,
}: PendingUsersProps) {
  const { t } = useI18n();
  const ui = t.ui;
  const params = useParams();
  const billingHref = useBillingHref();
  const routeCommunityId = params.communityId as string | undefined;
  const [state, formAction, isPending] = useActionState(
    updateUserStatus,
    initialState,
  );

  if (!users?.length) {
    return <PanelEmpty body={emptyLabel ?? ui.noMembers} />;
  }

  return (
    <div>
      {state?.message && !state.success ? (
        <p
          role="alert"
          className="mx-5 mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 sm:mx-6"
        >
          {state.message}
          {state.upgrade ? (
            <>
              {" "}
              <Link href={billingHref} className="underline underline-offset-2">
                {ui.seePlans}
              </Link>
            </>
          ) : null}
        </p>
      ) : null}
      <ul className={ROWS}>
        {users.map((user) => {
          const communityId =
            user.communityId ?? communityIdProp ?? routeCommunityId ?? "";
          return (
            <li
              key={`${communityId}-${user.id}`}
              className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${ROW}`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <Initials name={user.name || user.email} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                    <p className="truncate text-[15px] font-semibold text-ink">{user.name}</p>
                    <Badge tone={statusTone(user.memberStatus)}>
                      {memberStatusLabel(ui, user.memberStatus)}
                    </Badge>
                  </div>
                  <p className="truncate text-sm text-slate-500">{user.email}</p>
                  {user.communityTitle ? (
                    <p className="truncate text-sm text-slate-500">{user.communityTitle}</p>
                  ) : null}
                </div>
              </div>

              {user.memberStatus === "PENDING" ? (
                <form action={formAction} className="flex shrink-0 gap-2 pl-12 sm:pl-0">
                  <input type="hidden" name="userId" value={user.id} />
                  <input type="hidden" name="communityId" value={communityId} />
                  <Button
                    className={ROW_BUTTON}
                    type="submit"
                    name="action"
                    value="APPROVED"
                    disabled={isPending}
                  >
                    {ui.approve}
                  </Button>
                  <Button
                    variant="outline"
                    className={ROW_BUTTON}
                    type="submit"
                    name="action"
                    value="REJECTED"
                    disabled={isPending}
                  >
                    {ui.reject}
                  </Button>
                </form>
              ) : null}
              {promote && user.memberStatus === "APPROVED" && communityId ? (
                <div className="shrink-0 pl-12 sm:pl-0">
                  <PromoteMemberButton
                    communityId={communityId}
                    membershipId={user.id}
                    name={user.name}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
