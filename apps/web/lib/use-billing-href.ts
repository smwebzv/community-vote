import { useParams } from "next/navigation";

/** Billing inside the admin's workspace when we are in one, so its menu stays. */
export function useBillingHref() {
  const { communityId } = useParams<{ communityId?: string }>();
  return communityId ? `/admin/${communityId}/billing` : "/billing";
}
