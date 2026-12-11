import type { Metadata, Viewport } from "next";
import {
  Crimson_Pro,
  DM_Sans,
  IBM_Plex_Mono,
  Literata,
  Noto_Sans,
  Noto_Sans_Mono,
} from "next/font/google";
import { Analytics } from "@/components/analytics/analytics";
import { CookieConsent } from "@/components/analytics/cookie-consent";
import { HelpBox } from "@/components/help-box";
import { LanguageProvider } from "@/components/i18n/language-provider";
import { getRequestLocale } from "@/lib/i18n/locale";
import { publicIndex } from "@/lib/seo";
import "./globals.css";

// Headlines: an editorial serif, set semibold everywhere as in the design,
// so 600 is the only weight (a 500 asked for anywhere resolves to it).
const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-crimson",
  display: "swap",
});

// Body: a soft geometric grotesque. Variable, so every weight the app asks
// for (400 to 700) is real.
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

// Ballot serials, eyebrows, stamps.
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

// Greek locale only (Crimson Pro, DM Sans and Plex Mono have no Greek), so none of
// these is preloaded for everyone else.
const notoSans = Noto_Sans({
  subsets: ["latin", "greek"],
  variable: "--font-noto",
  display: "swap",
  preload: false,
});

// Greek headlines: an editorial serif with Greek and italics, so Greek pages
// keep the same "official document" voice as Crimson Pro gives English.
const literata = Literata({
  subsets: ["latin", "greek"],
  variable: "--font-literata",
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

// Greek eyebrows, ballot serials and stamps.
const notoMono = Noto_Sans_Mono({
  subsets: ["latin", "greek"],
  variable: "--font-noto-mono",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#332b28",
  colorScheme: "light",
};

export const metadata: Metadata = {
  ...publicIndex,
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      { url: "/apple-icon.svg", type: "image/svg+xml" },
    ],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getRequestLocale();
  return (
    <html
      lang={locale}
      className={`${crimsonPro.variable} ${dmSans.variable} ${plexMono.variable} ${notoSans.variable} ${literata.variable} ${notoMono.variable} ${locale === "el" ? "locale-el" : ""}`}
    >
      <body className="font-sans antialiased">
        <LanguageProvider locale={locale}>
          {children}
          <HelpBox />
          <Analytics />
          <CookieConsent />
        </LanguageProvider>
      </body>
    </html>
  );
}
