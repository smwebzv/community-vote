import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { SITE_NAME } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_ALT = `${SITE_NAME} — private voting for buildings, clubs and teams`;

/*
  The share card, in the look of the site: the cream ground, the headline in
  the heading serif on the left, and a ballot ticket on the right, drawn like
  the one voters get. Same colours as app/globals.css.
*/
const C = {
  paper: "#fef3e7",
  ballot: "#ffffff",
  ink: "#302420",
  rule: "#f2e3d2",
  perforation: "#e2cdb8",
  muted: "#6b5a52",
  body: "#574840",
  caps: "#43372f",
  bubble: "#a69388",
  accent: "#871c2a",
};

/*
  The site's own fonts, as static WOFF files in lib/og-fonts (the image
  renderer reads neither WOFF2 nor variable fonts). Greek uses Literata,
  Noto Sans and Noto Sans Mono, as the Greek site does. Licences are in
  lib/og-fonts/OFL-LICENSES.txt.
*/
type FontSpec = { name: string; file: string; weight: 400 | 500 | 600 };

const FONTS: Record<Locale, FontSpec[]> = {
  en: [
    { name: "Display", file: "crimson-pro-latin-600-normal.woff", weight: 600 },
    { name: "Sans", file: "dm-sans-latin-400-normal.woff", weight: 400 },
    { name: "Sans", file: "dm-sans-latin-600-normal.woff", weight: 600 },
    { name: "Mono", file: "ibm-plex-mono-latin-500-normal.woff", weight: 500 },
  ],
  el: [
    { name: "Display", file: "literata-latin-500-normal.woff", weight: 500 },
    { name: "DisplayGreek", file: "literata-greek-500-normal.woff", weight: 500 },
    { name: "Sans", file: "noto-sans-latin-400-normal.woff", weight: 400 },
    { name: "SansGreek", file: "noto-sans-greek-400-normal.woff", weight: 400 },
    { name: "Sans", file: "noto-sans-latin-600-normal.woff", weight: 600 },
    { name: "SansGreek", file: "noto-sans-greek-600-normal.woff", weight: 600 },
    { name: "Mono", file: "noto-sans-mono-latin-500-normal.woff", weight: 500 },
    { name: "MonoGreek", file: "noto-sans-mono-greek-500-normal.woff", weight: 500 },
  ],
};
/** The wordmark is Latin in both languages, and drawn in Newsreader like the
 * logo lockup (logos/export/logo-horizontal.svg). */
const BRAND_FONT: FontSpec = { name: "Brand", file: "newsreader-latin-600-normal.woff", weight: 600 };

/*
  Each Greek subset has its own family name: the renderer does not merge two
  files registered under one name, it keeps the first. Elements list both
  families (F.display etc.), Latin first, so Greek letters come from the
  Greek file and everything else from the Latin one.
*/
const F = {
  display: "Display, DisplayGreek",
  sans: "Sans, SansGreek",
  mono: "Mono, MonoGreek",
};

/**
 * Capitals for the ballot's small caps. Greek capitals drop their accents
 * (ΕΠΙΣΗΜΟ, not ΕΠΊΣΗΜΟ), which browsers do for lang="el" but the image
 * renderer does not, so it is done here.
 */
function caps(text: string, locale: Locale) {
  const upper = text.toLocaleUpperCase(locale);
  return locale === "el" ? upper.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC") : upper;
}

type LoadedFont = { name: string; data: Buffer; weight: 400 | 500 | 600; style: "normal" };
const fontCache = new Map<Locale, Promise<LoadedFont[]>>();

function loadFonts(locale: Locale) {
  let fonts = fontCache.get(locale);
  if (!fonts) {
    fonts = Promise.all(
      [...FONTS[locale], BRAND_FONT].map(async ({ name, file, weight }) => ({
        name,
        weight,
        style: "normal" as const,
        data: await readFile(join(process.cwd(), "lib/og-fonts", file)),
      })),
    );
    // A failed read is not cached, so the next request tries again.
    fonts.catch(() => fontCache.delete(locale));
    fontCache.set(locale, fonts);
  }
  return fonts;
}

let logoCache: Promise<string> | null = null;
/** The logo in the site header (public/logo.svg), as a data URI. */
function loadLogo() {
  logoCache ??= readFile(join(process.cwd(), "public/logo.svg")).then(
    (svg) => `data:image/svg+xml;base64,${svg.toString("base64")}`,
  );
  logoCache.catch(() => (logoCache = null));
  return logoCache;
}

/** Smaller type for longer headlines, so every card keeps the same layout. */
function headlineSize(title: string, locale: Locale) {
  const size = title.length <= 40 ? 64 : title.length <= 56 ? 56 : 50;
  return locale === "el" ? size - 4 : size;
}

/**
 * One branded card for Open Graph and Twitter/X.
 * `questions`: a list ballot (an audience's real questions) instead of the
 * demo ballot with one option marked.
 */
export async function renderSocialImage({
  locale,
  title,
  subtitle,
  questions,
}: {
  locale: Locale;
  title?: string;
  subtitle?: string;
  questions?: { heading: string; items: string[] };
}) {
  const t = getMessages(locale);
  const [fonts, logo] = await Promise.all([loadFonts(locale), loadLogo()]);
  const headline = title ?? t.ui.ogDefaultTitle;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "relative",
          padding: "64px 64px 64px 72px",
          backgroundColor: C.paper,
          color: C.ink,
          fontFamily: F.sans,
        }}
      >
        {/* Left: brand, headline, subtitle, address. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 580,
            height: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} width={52} height={52} alt="" style={{ borderRadius: 13 }} />
            <div style={{ display: "flex", fontFamily: "Brand", fontSize: 30, letterSpacing: "-0.01em" }}>
              {SITE_NAME}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              style={{
                display: "flex",
                fontFamily: F.display,
                fontSize: headlineSize(headline, locale),
                fontWeight: 500,
                lineHeight: 1.06,
                letterSpacing: "-0.02em",
                textWrap: "balance",
              }}
            >
              {headline}
            </div>
            <div style={{ display: "flex", fontSize: 26, lineHeight: 1.4, color: C.body, textWrap: "balance" }}>
              {subtitle ?? t.ui.ogDefaultSubtitle}
            </div>
          </div>

          <div style={{ display: "flex", fontSize: 20, color: C.muted }}>communityvote.app</div>
        </div>

        {/* Right: a ballot ticket, stub and perforation, like the voter's. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "relative",
            width: 440,
            overflow: "hidden",
            borderRadius: 22,
            backgroundColor: C.ballot,
            boxShadow: "0 1px 2px rgba(48,36,32,0.22), 0 26px 48px rgba(48,36,32,0.12)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: 62,
              padding: "0 28px",
              backgroundColor: C.paper,
              fontFamily: F.mono,
              fontSize: 13,
              letterSpacing: "0.14em",
            }}
          >
            <div style={{ display: "flex", color: C.caps }}>{caps(t.ballot.official, locale)}</div>
            <div style={{ display: "flex", color: C.muted }}>Nº 0417</div>
          </div>
          <div
            style={{
              display: "flex",
              margin: "0 18px",
              borderTop: `2px dashed ${C.perforation}`,
            }}
          />
          {/* The notches at either end of the perforation. */}
          {[-11, 429].map((left) => (
            <div
              key={left}
              style={{
                position: "absolute",
                top: 51,
                left,
                width: 22,
                height: 22,
                borderRadius: 22,
                backgroundColor: C.paper,
                display: "flex",
              }}
            />
          ))}

          <div style={{ display: "flex", flexDirection: "column", padding: "26px 28px 30px" }}>
            {questions ? (
              <QuestionList
                heading={caps(questions.heading, locale)}
                items={questions.items.slice(0, 4)}
              />
            ) : (
              <DemoBallot
                question={t.ballot.question}
                mark={caps(t.ballot.mark, locale)}
                options={[t.ballot.optNow, t.ballot.optLater, t.ballot.optNo]}
              />
            )}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}

/** Small caps line over the options, as on the ballot ("Mark one option"). */
function CapsRule({ children }: { children: string }) {
  // `children` arrives already in capitals (see caps()).
  return (
    <div
      style={{
        display: "flex",
        paddingBottom: 8,
        borderBottom: `1px solid ${C.rule}`,
        fontFamily: F.mono,
        fontSize: 12,
        letterSpacing: "0.14em",
        color: C.ink,
      }}
    >
      {children}
    </div>
  );
}

/** The demo question with its three options, the first one marked. */
function DemoBallot({
  question,
  mark,
  options,
}: {
  question: string;
  mark: string;
  options: string[];
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div
        style={{
          display: "flex",
          fontFamily: F.display,
          fontSize: 27,
          fontWeight: 500,
          lineHeight: 1.15,
          letterSpacing: "-0.015em",
          marginBottom: 20,
        }}
      >
        {question}
      </div>
      <CapsRule>{mark}</CapsRule>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
        {options.map((option, index) => {
          const on = index === 0;
          return (
            <div
              key={option}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "13px 16px",
                borderRadius: 14,
                border: `1.5px solid ${on ? C.accent : C.rule}`,
                backgroundColor: on ? "rgba(135,28,42,0.07)" : "#ffffff",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 26,
                  height: 26,
                  borderRadius: 26,
                  border: `2px solid ${on ? C.accent : C.bubble}`,
                  backgroundColor: on ? C.accent : "#ffffff",
                }}
              >
                {on ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 12.5l4.5 4.5L19 7.5"
                      stroke="#ffffff"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
              </div>
              <div style={{ display: "flex", fontSize: 19, fontWeight: 600 }}>{option}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** An audience's real questions, numbered as on a ballot with several. */
function QuestionList({ heading, items }: { heading: string; items: string[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <CapsRule>{heading}</CapsRule>
      {items.map((item, index) => (
        <div
          key={item}
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 16,
            padding: "15px 0",
            borderBottom: index < items.length - 1 ? `1px solid ${C.rule}` : "none",
          }}
        >
          <div
            style={{ display: "flex", width: 14, marginTop: 7, fontFamily: F.mono, fontSize: 14, color: C.bubble }}
          >
            {index + 1}
          </div>
          <div
            style={{
              display: "flex",
              flex: 1,
              fontFamily: F.display,
              fontSize: 23,
              fontWeight: 500,
              lineHeight: 1.2,
              letterSpacing: "-0.01em",
            }}
          >
            {item}
          </div>
        </div>
      ))}
    </div>
  );
}
