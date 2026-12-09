"use client";

import { useEffect, useState, useTransition } from "react";
import { Check, Copy } from "lucide-react";
import {
  inviteMembersByEmail,
  type InviteResult,
} from "@/app/actions/community/invite/actions";
import { Button } from "@/components/ui";
import { Modal } from "@/components/modal";
import { useI18n } from "@/components/i18n/language-provider";
import { fill } from "@/lib/i18n/ui";

type Tab = "link" | "email";

type Props = {
  communityId: string;
  communityName: string;
  open: boolean;
  onClose: () => void;
};

export function InviteMembersModal({
  communityId,
  communityName,
  open,
  onClose,
}: Props) {
  const { t } = useI18n();
  const ui = t.ui;
  const [tab, setTab] = useState<Tab>("link");
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<InviteResult | null>(null);
  const [pending, startTransition] = useTransition();

  const appUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_APP_URL ?? "");
  const inviteLink = `${appUrl}/invite/${communityId}`;

  useEffect(() => {
    if (!open) {
      setTab("link");
      setCopied(false);
      setEmail("");
      setResult(null);
    }
  }, [open]);

  const sendInvites = () => {
    setResult(null);
    startTransition(async () => {
      const res = await inviteMembersByEmail(communityId, email);
      setResult(res);
      // Keep only the addresses that still need attention.
      if (res.ok) setEmail((res.failed ?? []).map((f) => f.email).join(", "));
    });
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={ui.inviteMembers}
      titleId="invite-members-title"
      subtitle={communityName}
      size="md"
    >
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab("link")}
            className={`cursor-pointer rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              tab === "link"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {ui.shareLink}
          </button>
          <button
            type="button"
            onClick={() => setTab("email")}
            className={`cursor-pointer rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              tab === "email"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {t.auth.email}
          </button>
        </div>

        {tab === "link" ? (
          <div>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-600">
                {ui.inviteLink}
              </span>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={inviteLink}
                  className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none"
                />
                <Button
                  type="button"
                  className="shrink-0 px-4 py-3"
                  onClick={copyLink}
                >
                  {copied ? (
                    <>
                      <Check className="mr-1.5 inline h-4 w-4" />
                      {ui.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="mr-1.5 inline h-4 w-4" />
                      {ui.copy}
                    </>
                  )}
                </Button>
              </div>
            </label>
            <p className="mt-4 text-sm text-slate-500">
              {ui.inviteLinkHelp}
            </p>
          </div>
        ) : (
          <div>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-600">
                {ui.emailAddresses}
              </span>
              <input
                type="text"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setResult(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && email.trim() && !pending) {
                    e.preventDefault();
                    sendInvites();
                  }
                }}
                placeholder="anna@example.com, marko@example.com"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-accent/15"
              />
            </label>
            <Button
              type="button"
              className="mt-4 w-full"
              disabled={!email.trim() || pending}
              onClick={sendInvites}
            >
              {pending ? t.ui.unconfirmedSending : ui.sendInvitation}
            </Button>

            {result?.error ? (
              <p
                role="alert"
                className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                {result.error}
              </p>
            ) : null}

            {result?.ok && result.sent && result.sent.length > 0 ? (
              <div
                role="status"
                className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
              >
                <p className="font-semibold">
                  {result.sent.length === 1
                    ? ui.invitationSent
                    : fill(ui.invitationsSent, { n: result.sent.length })}
                </p>
                <p className="mt-1 break-words text-emerald-700/90">
                  {result.sent.join(", ")}. {ui.invitePendingHelp}
                </p>
              </div>
            ) : null}

            {result?.ok && result.failed && result.failed.length > 0 ? (
              <div
                role="alert"
                className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
              >
                <p className="font-semibold">{ui.notSent}</p>
                <ul className="mt-1 space-y-0.5">
                  {result.failed.map((f) => (
                    <li key={f.email} className="break-words">
                      {f.email} — {f.reason}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {!result ? (
              <p className="mt-4 text-sm text-slate-500">
                {ui.inviteEmailHelp}
              </p>
            ) : null}
          </div>
        )}
      </div>
    </Modal>
  );
}
