import { CreateElectionModal } from "@/components/admin/create-election-modal";
import { ElectionsList } from "@/components/admin/elections-list";
import { ADMIN_PAGE, PageHeader } from "@/components/admin/page-header";
import { AdminPanel } from "@/components/admin/panel";
import { getElections } from "@/app/actions/election/get/actions";
import { PAGE_SHELL } from "@/lib/layout";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
import { fill } from "@/lib/i18n/ui";

export default async function AdminElectionsPage({
  params,
}: {
  params: Promise<{ communityId: string }>;
}) {
  const { communityId } = await params;
  const elections = await getElections(communityId);
  const ui = getMessages(await getRequestLocale()).ui;

  return (
    <div className={`${PAGE_SHELL} ${ADMIN_PAGE}`}>
      <PageHeader
        title={ui.electionsTitle}
        description={ui.electionsLead}
        action={<CreateElectionModal communityId={communityId} />}
      />
      <AdminPanel
        className="mt-8"
        title={ui.allElections}
        description={elections.ok ? fill(ui.electionsTotal, { n: elections.elections.length }) : undefined}
      >
        <ElectionsList elections={elections} communityId={communityId} />
      </AdminPanel>
    </div>
  );
}
