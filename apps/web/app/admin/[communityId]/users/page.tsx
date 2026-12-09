import { InviteMembersButton } from "@/components/admin/election-admin-toolbar";
import { DemoteAdminButton } from "@/components/admin/demote-admin-button";
import { ADMIN_PAGE, PageHeader } from "@/components/admin/page-header";
import { PendingUsersList } from "@/components/admin/pending-list";
import { AdminPanel, Initials, ROW, ROWS } from "@/components/admin/panel";
import { Badge } from "@/components/ui";
import {
  getCommunityName,
  getMembers,
  getSession,
} from "@/lib/server/admin-data";
import { accountCopy } from "@/lib/i18n/account";
import { PAGE_SHELL } from "@/lib/layout";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";
import { fill } from "@/lib/i18n/ui";

export default async function AdminMembersPage({
  params,
}: {
  params: Promise<{ communityId: string }>;
}) {
  const { communityId } = await params;
  const [{ members, admins, pendingCount }, communityName, { user }] =
    await Promise.all([
      getMembers(communityId),
      getCommunityName(communityId),
      getSession(),
    ]);
  const locale = await getRequestLocale();
  const ui = getMessages(locale).ui;
  const copy = accountCopy(locale);

  return (
    <div className={`${PAGE_SHELL} ${ADMIN_PAGE}`}>
      <PageHeader
        title={ui.membersTitle}
        description={
          pendingCount > 0
            ? fill(ui.membersLeadPending, {
                n: members.length,
                pending: pendingCount,
              })
            : fill(members.length === 1 ? ui.membersLeadOne : ui.membersLead, { n: members.length })
        }
        action={
          <InviteMembersButton
            communityId={communityId}
            communityName={communityName}
            variant="dark"
          />
        }
      />
      {admins.length ? (
        <AdminPanel className="mt-8" title={copy.adminsTitle} description={copy.adminsLead}>
          <ul className={ROWS}>
            {admins.map((admin) => {
              const isYou = admin.memberId === user?.id;
              const name = admin.name || admin.email;
              return (
                <li
                  key={admin.id}
                  className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${ROW}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Initials name={name} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <p className="truncate text-[15px] font-semibold text-ink">{name}</p>
                        <Badge tone="accent">{copy.adminBadge}</Badge>
                        {isYou ? (
                          <span className="text-[13px] text-slate-500">{copy.you}</span>
                        ) : null}
                      </div>
                      <p className="truncate text-sm text-slate-500">{admin.email}</p>
                    </div>
                  </div>
                  {/* Another admin's rights can be taken back; never your own. */}
                  {isYou ? null : (
                    <div className="shrink-0 pl-12 sm:pl-0">
                      <DemoteAdminButton
                        communityId={communityId}
                        membershipId={admin.id}
                        name={name}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </AdminPanel>
      ) : null}
      <AdminPanel className="mt-6" title={ui.allMembers}>
        <PendingUsersList users={members} status="ALL" promote />
      </AdminPanel>
    </div>
  );
}
