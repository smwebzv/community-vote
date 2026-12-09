import { Suspense } from "react";
import RegisterForm from "@/components/auth/register-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { PublicNav } from "@/components/nav";
import { PAGE_SHELL } from "@/lib/layout";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export default async function RegisterPage() {
  const t = getMessages(await getRequestLocale());
  return (
    <>
      <PublicNav />
      <main
        className={`${PAGE_SHELL} flex min-h-[calc(100dvh-5.5rem)] items-center justify-center py-8 sm:py-10`}
      >
        <div className="w-full">
          <Suspense
            fallback={
              <AuthShell eyebrow={t.auth.registerEyebrow} title={t.auth.registerTitle}>
                <p className="mt-3 text-slate-600">{t.ui.loading}</p>
              </AuthShell>
            }
          >
            <RegisterForm />
          </Suspense>
        </div>
      </main>
    </>
  );
}
