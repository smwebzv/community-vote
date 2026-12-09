import { PublicNav } from "@/components/nav";
import { ConfirmEmailCard } from "@/components/auth/confirm-email-card";
import { PAGE_SHELL } from "@/lib/layout";

export default async function ConfirmEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; type?: string }>;
}) {
  const { token, type } = await searchParams;
  const valid = Boolean(token) && (type === "signup" || type === "magiclink");

  return (
    <>
      <PublicNav />
      <main
        className={`${PAGE_SHELL} flex min-h-[calc(100dvh-5.5rem)] items-center justify-center py-8 sm:py-10`}
      >
        <ConfirmEmailCard
          token={valid ? token! : null}
          type={type === "magiclink" ? "magiclink" : "signup"}
        />
      </main>
    </>
  );
}
