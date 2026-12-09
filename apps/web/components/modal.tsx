"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { useI18n } from "@/components/i18n/language-provider";

const escapeStack: Array<() => void> = [];

const sizes = {
  sm: "max-w-[420px]",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
} as const;

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  titleId: string;
  subtitle?: string;
  size?: keyof typeof sizes;
  children: ReactNode;
  headerBorder?: boolean;
  panelClassName?: string;
  zClassName?: string;
  lockScroll?: boolean;
};

export function Modal({
  open,
  onClose,
  title,
  titleId,
  subtitle,
  size = "md",
  children,
  headerBorder = false,
  panelClassName = "",
  zClassName = "z-50",
  lockScroll = true,
}: Props) {
  const { t } = useI18n();
  useEffect(() => {
    if (!open) return;
    const close = () => onClose();
    escapeStack.push(close);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (escapeStack[escapeStack.length - 1] !== close) return;
      close();
    };
    document.addEventListener("keydown", onKeyDown);
    if (lockScroll) document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      const index = escapeStack.lastIndexOf(close);
      if (index >= 0) escapeStack.splice(index, 1);
      if (lockScroll) document.body.style.overflow = "";
    };
  }, [open, onClose, lockScroll]);

  if (!open) return null;

  return (
    <div className={`fixed inset-0 ${zClassName} flex items-end justify-center overflow-x-hidden p-0 sm:items-center sm:p-4`}>
      <button
        type="button"
        aria-label={t.ui.closeAria}
        className="absolute inset-0 bg-slate-950/45"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 flex max-h-[92dvh] w-full min-w-0 flex-col overflow-x-hidden overflow-y-auto overscroll-contain rounded-t-3xl border border-slate-200 bg-white shadow-xl sm:max-h-[90vh] sm:rounded-3xl ${sizes[size]} ${panelClassName}`}
      >
        <div
          className={`flex shrink-0 items-start justify-between gap-4 px-5 py-4 sm:px-6 ${
            headerBorder ? "sticky top-0 z-10 border-b border-slate-100 bg-white" : ""
          }`}
        >
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-xl font-medium text-slate-950 tracking-tight">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-950"
            aria-label={t.ui.closeModal}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
