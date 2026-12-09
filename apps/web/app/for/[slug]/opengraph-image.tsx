import { audienceBySlug } from "@/lib/audiences";
import { OG_ALT, OG_SIZE, renderSocialImage } from "@/lib/og-image";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function AudienceOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getRequestLocale();
  const audience = audienceBySlug(slug, locale);
  const ui = getMessages(locale).ui;
  return renderSocialImage({
    locale,
    title: audience?.ogTitle ?? ui.ogDefaultTitle,
    subtitle: audience?.ogSubtitle ?? ui.ogDefaultSubtitle,
    // The same ballot as the page's hero: the questions this group votes on.
    questions: audience
      ? { heading: audience.questionsTitle, items: audience.questions }
      : undefined,
  });
}
