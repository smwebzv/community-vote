import { PublicNav } from "@/components/nav";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { PAGE_SHELL } from "@/lib/layout";

export default function ForgotPasswordPage() {
  return (
    <>
      <PublicNav />
      <main
        className={`${PAGE_SHELL} flex min-h-[calc(100dvh-5.5rem)] items-center justify-center py-8 sm:py-10`}
      >
        <ForgotPasswordForm />
      </main>
    </>
  );
}
