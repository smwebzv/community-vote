import { cookies } from "next/headers";
import {
  BillingManagePlan,
  type Plan,
} from "@/components/admin/billing-manage-plan";
import { PAGE_SHELL } from "@/lib/layout";
import { BillingInvoices, type Invoice } from "@/components/admin/billing-invoices";
import { ADMIN_PAGE, PageHeader } from "@/components/admin/page-header";
import type { BillingInfo } from "@/app/actions/billing/actions";
import { getRequestLocale } from "@/lib/i18n/locale";
import { getMessages, type Messages } from "@/lib/i18n/messages";

function plansFrom(t: Messages["billing"]): Plan[] {
  return [
    {
      id: "FREE",
      name: "Free",
      price: 0,
      voters: 15,
      features: t.freeFeatures,
    },
    {
      id: "PRO",
      name: "Pro",
      price: 25,
      voters: 50,
      features: t.proFeatures,
    },
    {
      id: "BUSINESS",
      name: "Business",
      price: 59,
      voters: 250,
      features: t.businessFeatures,
    },
    {
      id: "CUSTOM",
      name: "Custom",
      price: null,
      voters: null,
      contact: true,
      features: t.customFeatures,
    },
  ];
}

async function apiGet<T>(path: string, accessToken: string | undefined) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function getAllAdminCommunitiMembers(accessToken: string | undefined) {
  // Approved members across the admin's communities. API down or an error: show 0, don't crash.
  const data = await apiGet<unknown>(
    "/admin/communities/get-all-community-members",
    accessToken,
  );
  return typeof data === "number" ? data : 0;
}

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ portal?: string }>;
}) {
  const { portal } = await searchParams;
  const locale = await getRequestLocale();
  const t = getMessages(locale);
  const B = t.billing;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  const userId = cookieStore.get("user")?.value;
  const user = userId ? JSON.parse(userId) : null;
  const [membersCount, billingData, invoiceData] = await Promise.all([
    getAllAdminCommunitiMembers(accessToken),
    apiGet<BillingInfo>("/billing/me", accessToken),
    apiGet<Invoice[]>("/billing/invoices", accessToken),
  ]);
  const invoices = Array.isArray(invoiceData) ? invoiceData : [];
  // The plan lives in the database (changed by Paddle webhooks); the cookie
  // copy from login can be stale, so it is only a fallback.
  const billing: BillingInfo = billingData ?? {
    configured: false,
    environment: null,
    clientToken: null,
    plan: user?.packagePlan ?? "FREE",
    status: "none",
    interval: null,
    renewsAt: null,
    cancelAtPeriodEnd: false,
    hasSubscription: false,
  };

  return (
    <main className={`${PAGE_SHELL} ${ADMIN_PAGE}`}>
      <PageHeader
        crumbs={[{ href: "/my-communities", label: t.my.title }]}
        title={B.title}
        description={B.lead}
      />

      {portal === "unavailable" ? (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800"
        >
          {B.portalUnavailable}
        </p>
      ) : null}

      <BillingManagePlan
        membersCount={membersCount}
        plans={plansFrom(B)}
        initialBilling={billing}
      />

      <BillingInvoices invoices={invoices} />
    </main>
  );
}
