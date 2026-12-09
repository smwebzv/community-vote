import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const noIndex: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export const publicIndex: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "community voting",
    "private voting",
    "online voting for clubs",
    "HOA voting",
    "residents association vote",
    "secret ballot",
    "team polls",
  ],
  category: "business",
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

/**
 * Per-page metadata that keeps title, description, canonical, Open Graph and
 * Twitter in sync. Next replaces `openGraph`/`twitter` wholesale per segment,
 * so a page that sets only a title would otherwise lose siteName, locale and
 * the card type. The image comes from the segment's opengraph-image /
 * twitter-image file, or the root one.
 */
export function pageMetadata({
  title,
  absoluteTitle,
  description,
  path,
}: {
  title: string;
  /** Use as the full <title> instead of "%s · Community Vote". */
  absoluteTitle?: string;
  description: string;
  path: string;
}): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  const socialTitle = absoluteTitle ?? `${title} · ${SITE_NAME}`;
  // Next replaces openGraph/twitter wholesale per page, so the shared card has
  // to be named here or pages without their own image share with no picture.
  const image = `${SITE_URL}/opengraph-image`;
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
  };
}
