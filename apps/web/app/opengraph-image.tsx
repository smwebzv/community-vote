import { OG_ALT, OG_SIZE, renderSocialImage } from "@/lib/og-image";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const locale = await getRequestLocale();
  const ui = getMessages(locale).ui;
  return renderSocialImage({
    locale,
    title: ui.ogDefaultTitle,
    subtitle: ui.ogDefaultSubtitle,
  });
}
