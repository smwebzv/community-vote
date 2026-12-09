import { PublicNav } from "@/components/nav";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { PAGE_SHELL } from "@/lib/layout";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <>
      <PublicNav />
      <main
        className={`${PAGE_SHELL} flex min-h-[calc(100dvh-5.5rem)] items-center justify-center py-8 sm:py-10`}
      >
        <ResetPasswordForm token={token || null} />
      </main>
    </>
  );
}
