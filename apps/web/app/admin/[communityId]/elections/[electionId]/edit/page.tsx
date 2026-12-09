import { notFound } from "next/navigation";
import { getElectionById } from "@/app/actions/election/getbyid/actions";
import EditElection from "@/components/admin/edit-election";
import { ADMIN_PAGE, PageHeader } from "@/components/admin/page-header";
import { PAGE_SHELL } from "@/lib/layout";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export default async function Page({
  params,
}: {
  params: Promise<{ electionId: string; communityId: string }>;
}) {
  const { electionId, communityId } = await params;
  const election = await getElectionById(electionId, communityId ?? "");

  if (!election || "error" in election) {
    notFound();
  }
  const ui = getMessages(await getRequestLocale()).ui;
  const base = `/admin/${communityId}/elections`;
  return (
    <main className={`${PAGE_SHELL} ${ADMIN_PAGE}`}>
      <PageHeader
        crumbs={[
          { href: base, label: ui.electionsTitle },
          { href: `${base}/${electionId}`, label: election.title },
        ]}
        title={ui.editElection}
      />
      <div className="mt-8">
        <EditElection election={election} communityId={communityId ?? ""} />
      </div>
    </main>
  );
}
