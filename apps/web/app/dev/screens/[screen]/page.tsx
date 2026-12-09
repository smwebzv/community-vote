import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { OverviewScreen, ResultsScreen } from "@/components/admin/screens";
import { HeroBallot } from "@/components/landing/hero-ballot";
import {
  DEMO_COMMUNITY_ID,
  DEMO_RESULTS_ELECTION_ID,
  demoAdmin,
} from "@/lib/demo/admin-screens";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
import { noIndex } from "@/lib/seo";

/*
  The admin screens filled with made-up data, to look at them without an
  account, and the demo ballot for the ad images. Development only: in a
  production build every address here is a 404.
*/

export const metadata: Metadata = noIndex;
export const dynamic = "force-dynamic";

export default async function DemoScreen({
  params,
}: {
  params: Promise<{ screen: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const { screen } = await params;

  // The demo ballot alone on the ground: the product picture for the ads
  // (logos/export/google-ads).
  if (screen === "ballot") {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <div className="w-full max-w-[460px]">
          <HeroBallot />
        </div>
      </main>
    );
  }

  const ui = getMessages(await getRequestLocale()).ui;
  const demo = demoAdmin(await getRequestLocale());
  const base = `/admin/${DEMO_COMMUNITY_ID}`;

  let page: React.ReactNode;
  let currentPath: string;
  if (screen === "overview") {
    currentPath = `${base}/dashboard`;
    page = (
      <OverviewScreen
        ui={ui}
        communityId={DEMO_COMMUNITY_ID}
        communityName={demo.communityName}
        elections={{ ok: true, elections: demo.elections }}
        members={demo.members}
        pendingCount={demo.pendingCount}
      />
    );
  } else if (screen === "results") {
    currentPath = `${base}/elections/${DEMO_RESULTS_ELECTION_ID}/results`;
    page = (
      <ResultsScreen
        ui={ui}
        communityId={DEMO_COMMUNITY_ID}
        electionId={DEMO_RESULTS_ELECTION_ID}
        title={demo.results.title}
        sections={demo.results.sections}
        turnout={demo.results.turnout}
        resultsToken="demo"
        closed
      />
    );
  } else {
    notFound();
  }

  return (
    <AdminShell
      communityId={DEMO_COMMUNITY_ID}
      meta={{ communityName: demo.communityName, pendingCount: demo.pendingCount }}
      userName={demo.admin.name}
      userEmail={demo.admin.email}
      currentPath={currentPath}
    >
      <div>{page}</div>
    </AdminShell>
  );
}
