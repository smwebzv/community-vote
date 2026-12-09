// Renders the logo SVGs in logos/export to every PNG we need, in Chromium.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const require = createRequire(new URL("../../package.json", import.meta.url));
const { chromium } = require("@playwright/test");

const EXPORT = fileURLToPath(new URL("../export", import.meta.url));
const WINE = "#871c2a";
const sizes = JSON.parse(readFileSync(join(EXPORT, "sizes.json"), "utf8"));
const aspect = {
  "icon.svg": 1, "icon-square.svg": 1, "icon-light.svg": 1,
  "mark.svg": 405 / 313, "mark-white.svg": 405 / 313,
  "logo.svg": 2,
  "logo-horizontal.svg": sizes.horizontal[0] / sizes.horizontal[1],
  "logo-horizontal-white.svg": sizes.horizontal[0] / sizes.horizontal[1],
  "logo-stacked.svg": sizes.stacked[0] / sizes.stacked[1],
};

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);
const page = await browser.newPage();

/**
 * One PNG: canvas w x h, background (null = transparent), the SVG fitted
 * into `fill` of the canvas width or height (whichever binds first), centred.
 */
async function render(svgName, out, w, h, { bg = null, fill = 1 } = {}) {
  const data = readFileSync(join(EXPORT, svgName)).toString("base64");
  const a = aspect[svgName];
  let iw = w * fill;
  let ih = iw / a;
  if (ih > h * fill) {
    ih = h * fill;
    iw = ih * a;
  }
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(
    `<html><body style="margin:0;width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;background:${bg ?? "transparent"}">` +
      `<img src="data:image/svg+xml;base64,${data}" style="width:${iw}px;height:${ih}px;display:block"></body></html>`,
  );
  await page.waitForTimeout(60);
  mkdirSync(join(EXPORT, out, ".."), { recursive: true });
  await page.screenshot({ path: join(EXPORT, out), omitBackground: !bg, type: "png" });
  console.log(out);
}

// Standard sizes (the skill's set): the square icon, and the 2:1 logo by width.
for (const s of [16, 32, 48, 192, 512, 1024, 2048]) {
  await render("icon.svg", `png/icon-${s}.png`, s, s);
  await render("logo.svg", `png/logo-${s}.png`, s, Math.max(1, Math.round(s / 2)));
}

// Web app icons.
for (const s of [16, 32, 48]) await render("icon.svg", `web/favicon-${s}.png`, s, s);
await render("icon-square.svg", "web/apple-touch-icon.png", 180, 180);
await render("icon.svg", "web/icon-192.png", 192, 192);
await render("icon.svg", "web/icon-512.png", 512, 512);
// Maskable: full-bleed wine, the mark inside the 80% safe circle.
await render("mark-white.svg", "web/icon-maskable-512.png", 512, 512, { bg: WINE, fill: 0.56 });

// Google Ads: logos.
await render("mark-white.svg", "google-ads/logo-square-1200x1200.png", 1200, 1200, { bg: WINE, fill: 0.56 });
await render("icon.svg", "google-ads/logo-square-white-1200x1200.png", 1200, 1200, { bg: "#ffffff", fill: 0.7 });
await render("logo-stacked.svg", "google-ads/logo-square-name-1200x1200.png", 1200, 1200, { bg: "#ffffff", fill: 0.8 });
await render("logo-horizontal.svg", "google-ads/logo-landscape-1200x300.png", 1200, 300, { bg: "#ffffff", fill: 0.86 });
await render("logo-horizontal.svg", "google-ads/logo-landscape-transparent-1200x300.png", 1200, 300, { fill: 0.86 });

await browser.close();
