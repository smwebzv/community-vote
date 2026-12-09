import { WelcomeStatus } from "@/components/pricing/welcome-status";
import { PAGE_SHELL } from "@/lib/layout";

export default function WelcomePage() {
  return (
    <main className={`${PAGE_SHELL} flex justify-center py-12 sm:py-16`}>
      <WelcomeStatus />
    </main>
  );
}
