// Google Ads marketing images, in the three ratios Google asks for: the demo
// ballot (one option marked) per language, and the home page's two
// illustrations, all on the cream ground.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const require = createRequire(new URL("../../package.json", import.meta.url));
const { chromium } = require("@playwright/test");

const OUT = fileURLToPath(new URL("../export/google-ads", import.meta.url));
const PAGE = "http://localhost:3000/dev/screens/ballot";

// [file size, CSS viewport, device scale]: the ballot keeps its real width,
// the scale brings the shot up to the pixel size Google wants.
const SHOTS = [
  ["1200x628", { width: 1500, height: 785 }, 0.8],
  ["1200x1200", { width: 800, height: 800 }, 1.5],
  ["960x1200", { width: 640, height: 800 }, 1.5],
];

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);

for (const locale of ["en", "el"]) {
  for (const [name, viewport, deviceScaleFactor] of SHOTS) {
    const context = await browser.newContext({ viewport, deviceScaleFactor, reducedMotion: "reduce" });
    await context.addCookies([{ name: "cv_locale", value: locale, url: PAGE }]);
    // "denied": no banner, and no analytics from the shoot.
    await context.addInitScript(() => window.localStorage.setItem("cv_consent", "denied"));
    const page = await context.newPage();
    await page.goto(PAGE, { waitUntil: "networkidle" });
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await page.getByRole("radio").first().click();
    await page.waitForTimeout(400);
    const file = join(OUT, `marketing-${locale}-${name}.png`);
    await page.screenshot({ path: file, type: "png" });
    console.log(file);
    await context.close();
  }
}
// The home page's illustrations, no words on them, on the cream ground: the
// same three ratios. `fill` is the share of the canvas the picture may take
// (the communities one carries its own margin, so it may take all of it).
const ART = [
  ["people", "/landing/hero-community.webp", 1104 / 846, 0.9],
  ["communities", "/landing/about-communities.webp", 1104 / 1216, 1],
];
const SIZES = [
  [1200, 628],
  [1200, 1200],
  [960, 1200],
];
{
  const page = await browser.newPage();
  for (const [name, src, aspect, fill] of ART) {
    for (const [w, h] of SIZES) {
      let iw = w * fill;
      let ih = iw / aspect;
      if (ih > h * fill) {
        ih = h * fill;
        iw = ih * aspect;
      }
      await page.setViewportSize({ width: w, height: h });
      await page.setContent(
        `<html><body style="margin:0;width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;background:#fef3e7">` +
          `<img src="${new URL(src, PAGE).href}" style="width:${Math.round(iw)}px;height:${Math.round(ih)}px;display:block"></body></html>`,
        { waitUntil: "networkidle" },
      );
      const file = join(OUT, `marketing-${name}-${w}x${h}.png`);
      await page.screenshot({ path: file, type: "png" });
      console.log(file);
    }
  }
}

await browser.close();
