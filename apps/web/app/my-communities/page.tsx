import Link from "next/link";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { CreateCommunitySection } from "@/components/community/create-community-section";
import { AppNav } from "@/components/nav";
import { PAGE_SHELL } from "@/lib/layout";
import { Badge } from "@/components/ui";
import { getRequestLocale } from "@/lib/i18n/locale";
import { getMessages, type Messages } from "@/lib/i18n/messages";

export type communities = {
  title: string;
  id: string;
  membersCount?: number;
  electionsCount?: number;
  memberCount?: number;
  electionCount?: number;
};

// Each community gets a stable colour so the list is easy to scan.
/* Flat colours that sit with the sage ground and the navy: ink, the ballot
   blue, deep sage, petrol and the green-grey of the text. */
const AVATARS = [
  "bg-ink text-white",
  "bg-accent text-white",
  "bg-[#2f6b55] text-white",
  "bg-[#35616e] text-white",
  "bg-slate-700 text-white",
];

function metaLine(c: communities, copy: Messages["my"]) {
  const members = c.membersCount ?? c.memberCount;
  const elections = c.electionsCount ?? c.electionCount;
  const parts: string[] = [];
  if (typeof members === "number") {
    parts.push(
      `${members} ${members === 1 ? copy.memberOne : copy.memberMany}`,
    );
  }
  if (typeof elections === "number") {
    parts.push(
      `${elections} ${elections === 1 ? copy.electionOne : copy.electionMany}`,
    );
  }
  return parts.length > 0 ? parts.join(" · ") : null;
}

function CommunityCard({
  community,
  href,
  role,
  copy,
}: {
  community: communities;
  href: string;
  role: "admin" | "member";
  copy: Messages["my"];
}) {
  const meta = metaLine(community, copy);
  const initial = community.title.trim().charAt(0).toUpperCase() || "C";
  const isAdmin = role === "admin";
  const avatar = AVATARS[community.title.length % AVATARS.length];

  return (
    <Link
      href={href}
      className="group flex min-w-0 items-center gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_1px_0_rgb(48_36_32/0.04),0_8px_24px_-16px_rgb(48_36_32/0.2)] transition duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_20px_36px_-20px_rgb(48_36_32/0.38)] sm:gap-4 sm:p-5"
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-medium ${avatar}`}
      >
        {initial}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold text-slate-950">{community.title}</p>
        <p className="mt-0.5 truncate text-sm text-slate-500">
          {isAdmin ? copy.youRun : copy.youVote}
          {meta ? ` · ${meta}` : ""}
        </p>
      </div>
      <span
        className={`hidden shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold sm:inline ${
          isAdmin ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-600"
        }`}
      >
        {isAdmin ? copy.admin : copy.member}
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-slate-300" />
    </Link>
  );
}

function PendingCommunityCard({
  community,
  copy,
}: {
  community: communities;
  copy: Messages["my"];
}) {
  const initial = community.title.trim().charAt(0).toUpperCase() || "C";

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-3xl border border-slate-200 bg-white p-4 sm:gap-4 sm:p-5">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-lg font-bold text-slate-500">
        {initial}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold text-slate-950">{community.title}</p>
        <p className="mt-0.5 truncate text-sm text-slate-500">
          {copy.pendingBody}
        </p>
      </div>
      <Badge>{copy.pending}</Badge>
    </div>
  );
}

function CommunityGroup({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-8 last:mb-0">
      <div className="mb-3">
        <h2 className="font-display text-lg font-medium text-slate-950 tracking-tight">
          {title}
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">{hint}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        {children}
      </div>
    </section>
  );
}

export default async function MyCommunitiesPage() {
  const messages = getMessages(await getRequestLocale());
  const copy = messages.my;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  const userCookie = cookieStore.get("user")?.value;

  const id = userCookie ? JSON.parse(userCookie).id : null;
  // API down or an error page: say so instead of crashing, and never show
  // the "you have no communities yet" screen for a failed load.
  let data: { admins?: communities[]; members?: communities[] } | null = null;
  let unreachable = false;
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/community/${id}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      },
    );
    if (res.ok) data = await res.json();
    else unreachable = res.status >= 500;
  } catch {
    unreachable = true;
  }
  const loadFailed = data === null;
  const admins: communities[] = data?.admins ?? [];
  const members: communities[] = data?.members ?? [];

  let pending: communities[] = [];
  try {
    const pendingRes = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/community/me/pending`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      },
    );
    if (pendingRes.ok) {
      const pendingData = await pendingRes.json();
      const list = Array.isArray(pendingData)
        ? pendingData
        : (pendingData?.pending ?? []);
      pending = list.filter((c: communities) => c?.id && c?.title);
    }
  } catch {
    pending = [];
  }

  const empty =
    !loadFailed &&
    admins.length === 0 &&
    members.length === 0 &&
    pending.length === 0;

  return (
    <div className="min-h-screen bg-slate-100">
      <AppNav />
      <main className={`${PAGE_SHELL} py-6 sm:py-10`}>
        {loadFailed ? (
          <p
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {unreachable
              ? messages.billing.serverUnreachable
              : messages.billing.genericError}
          </p>
        ) : null}
        <CreateCommunitySection
          excludeIds={[...admins, ...members, ...pending].map((c) => c.id)}
          empty={empty}
        />

        {!empty ? (
          <>
            {admins.length > 0 ? (
              <CommunityGroup
                title={copy.adminGroup}
                hint={copy.adminHint}
              >
                {admins.map((c) => (
                  <CommunityCard
                    key={c.id}
                    community={c}
                    href={`/admin/${c.id}/dashboard`}
                    role="admin"
                    copy={copy}
                  />
                ))}
              </CommunityGroup>
            ) : null}

            {members.length > 0 ? (
              <CommunityGroup
                title={copy.memberGroup}
                hint={copy.memberHint}
              >
                {members.map((c) => (
                  <CommunityCard
                    key={c.id}
                    community={c}
                    href={`/community/${c.id}`}
                    role="member"
                    copy={copy}
                  />
                ))}
              </CommunityGroup>
            ) : null}
          </>
        ) : null}

        {pending.length > 0 ? (
          <CommunityGroup
            title={copy.pendingGroup}
            hint={copy.pendingHint}
          >
            {pending.map((c) => (
              <PendingCommunityCard key={c.id} community={c} copy={copy} />
            ))}
          </CommunityGroup>
        ) : null}
      </main>
    </div>
  );
}
