"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { MessageCircle, X } from "lucide-react";
import { FIELD, FIELD_LABEL } from "@/components/admin/panel";
import { useI18n } from "@/components/i18n/language-provider";
import { Button } from "@/components/ui";
import { fill } from "@/lib/i18n/ui";
import { CONTACT_EMAIL } from "@/lib/site";

type Errors = { message?: string; email?: string; send?: string };

/**
 * Help in the corner of every page: the visitor writes what went wrong and
 * leaves an email, and it is emailed to support. Not a live chat; the answer
 * comes by email.
 */
export function HelpBox() {
  const { t } = useI18n();
  const ui = t.ui;
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ message: string; email: string }>();
  const [errors, setErrors] = useState<Errors>({});
  const buttonRef = useRef<HTMLButtonElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const boxRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (open) messageRef.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    // A sent message is done with; an unsent one is still there next time.
    setSent(undefined);
    buttonRef.current?.focus();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const emailInput = event.currentTarget.elements.namedItem(
      "email",
    ) as HTMLInputElement;
    const email = emailInput.value.trim();
    const message = messageRef.current?.value.trim() ?? "";
    const missing: Errors = {
      message: message ? undefined : ui.helpEmpty,
      email: email && emailInput.validity.valid ? undefined : ui.invalidEmail,
    };
    setErrors(missing);
    if (missing.message || missing.email) return;

    setSending(true);
    // Straight from the browser, so the API limits each visitor, not the site.
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/support`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, message }),
    }).catch(() => null);
    setSending(false);

    if (res?.ok) {
      setSent({ message, email });
      // The form goes away, and the focus must not go with it.
      boxRef.current?.focus();
    } else if (res?.status === 400) setErrors({ email: ui.invalidEmail });
    else setErrors({ send: fill(ui.helpFailed, { email: CONTACT_EMAIL }) });
  };

  return (
    <div className="no-print">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-label={ui.helpOpen}
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-30 flex h-12 min-w-12 items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-cream shadow-lg transition-colors hover:bg-wine-deep sm:px-5"
      >
        <MessageCircle aria-hidden className="h-5 w-5" />
        <span className="hidden sm:inline">{ui.helpOpen}</span>
      </button>

      {/* Hidden, not removed, so closing it keeps what was written. */}
      <section
        ref={boxRef}
        tabIndex={-1}
        hidden={!open}
        role="dialog"
        aria-labelledby="help-title"
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
        }}
        className="fixed inset-x-3 bottom-3 z-30 max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl outline-none sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-96"
      >
        <header className="flex items-center justify-between gap-3 bg-cocoa py-2.5 pl-5 pr-2.5 text-cream">
          <h2 id="help-title" className="font-display text-lg">
            {ui.helpTitle}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label={ui.closeAria}
            className="rounded-xl p-2 transition-colors hover:bg-white/10"
          >
            <X aria-hidden className="h-5 w-5" />
          </button>
        </header>

        <div className="space-y-4 p-5">
          <Bubble>{ui.helpHello}</Bubble>
          <div role="status" className="space-y-4 empty:hidden">
            {sent ? (
              <>
                <Bubble mine>{sent.message}</Bubble>
                <Bubble>{fill(ui.helpSent, { email: sent.email })}</Bubble>
              </>
            ) : null}
          </div>
          {sent ? null : (
            <form noValidate onSubmit={submit} className="space-y-4">
              <label className="block">
                <span className={FIELD_LABEL}>{ui.helpMessage}</span>
                <textarea
                  ref={messageRef}
                  name="message"
                  rows={4}
                  maxLength={4000}
                  aria-invalid={Boolean(errors.message)}
                  className={`${FIELD} mt-1.5 resize-none`}
                />
                <FieldError>{errors.message}</FieldError>
              </label>
              <label className="block">
                <span className={FIELD_LABEL}>{t.auth.email}</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className={`${FIELD} mt-1.5`}
                />
                <FieldError>{errors.email}</FieldError>
              </label>
              <FieldError>{errors.send}</FieldError>
              <Button type="submit" disabled={sending} className="w-full">
                {sending ? ui.helpSending : ui.helpSend}
              </Button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

function Bubble({ mine, children }: { mine?: boolean; children: ReactNode }) {
  return (
    <p
      className={`w-fit max-w-[90%] whitespace-pre-line break-words rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
        mine
          ? "ml-auto rounded-br-md bg-accent text-cream"
          : "rounded-bl-md bg-slate-100 text-ink"
      }`}
    >
      {children}
    </p>
  );
}

function FieldError({ children }: { children?: string }) {
  return children ? (
    <span role="alert" className="mt-1 block text-sm text-red-600">
      {children}
    </span>
  ) : null;
}
