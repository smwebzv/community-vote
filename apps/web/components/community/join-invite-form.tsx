"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import {
  joinCommunity,
  type JoinCommunityState,
} from "@/app/actions/community/join/actions";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";

const initial: JoinCommunityState = {};

export function JoinInviteForm({
  communityId,
  communityTitle,
}: {
  communityId: string;
  communityTitle: string;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [state, action, pending] = useActionState(joinCommunity, initial);

  useEffect(() => {
    if (state.message) router.push("/my-communities");
  }, [state.message, router]);

  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="communityId" value={communityId} />
      {state.errors?.message ? (
        <p className="mb-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {state.errors.message}
        </p>
      ) : null}
      <Button className="w-full" type="submit" disabled={pending}>
        {pending
          ? t.my.joining
          : fill(t.ui.inviteRequest, { title: communityTitle })}
      </Button>
    </form>
  );
}
