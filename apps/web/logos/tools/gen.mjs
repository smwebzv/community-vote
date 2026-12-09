// Builds every SVG of the Community Vote logo (a C closed by a tick) from one
// source: the mark's geometry on a 512 grid and the wordmark outlined from the
// app's own Newsreader 600, so no file depends on an installed font.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "logos/export");
fs.mkdirSync(OUT, { recursive: true });

// The cream & wine palette (app/globals.css).
const WINE = "#871c2a";
const PEACH = "#f8bb83";
const CREAM = "#fef3e7";
const ESPRESSO = "#302420";
// The app icon: a cream C and a peach tick on a wine tile.
const ICON = { bg: WINE, c: CREAM, tick: PEACH };
// For dark backgrounds (the cocoa header, the admin menu): a cream tile.
const ICON_LIGHT = { bg: CREAM, c: ESPRESSO, tick: WINE };

const font = opentype.loadSync(path.join(ROOT, "lib/og-fonts/newsreader-latin-600-normal.woff"));
const NAME = "Community Vote";
const CAP = font.tables.os2.sCapHeight / font.unitsPerEm; // 0.67
const TEXT_OPTS = { kerning: true, letterSpacing: -0.02 };

/** The mark on its 512 grid: the C and the tick, as strokes. */
function markStrokes(c, tick) {
  return (
    `<g fill="none" stroke-width="64" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M288 170A116 116 0 1 0 218 372" stroke="${c}"/>` +
    `<path d="M248 263L306 321L418 167" stroke="${tick}"/>` +
    `</g>`
  );
}
// Painted extent of the strokes on the 512 grid (C centre 210.5,256.3 r116+32).
const MARK_BOX = { x: 62, y: 108, w: 389, h: 297 };

/** The tile: rounded (rx on the 512 grid) or square, with the mark. */
function tile({ bg, c, tick, rx = 120 }) {
  return `<rect width="512" height="512"${rx ? ` rx="${rx}"` : ""} fill="${bg}"/>${markStrokes(c, tick)}`;
}

/** Group placing 512-grid content at (x, y) with size s. */
const place = (x, y, s, inner, id) =>
  `<g${id ? ` id="${id}"` : ""} transform="translate(${r(x)} ${r(y)}) scale(${r(s / 512, 6)})">${inner}</g>`;
const r = (n, d = 2) => Number(n.toFixed(d));

/** The name, outlined, with its baseline at y and left edge at x. */
function wordmark(x, baseline, size, fill) {
  const p = font.getPath(NAME, x, baseline, size, TEXT_OPTS);
  p.fill = fill;
  return { svg: `<g id="wordmark"><path d="${p.toPathData(2)}" fill="${fill}"/></g>`, box: p.getBoundingBox() };
}
const textWidth = (size) => font.getPath(NAME, 0, 0, size, TEXT_OPTS).getBoundingBox().x2;

const svg = (w, h, body, label = "Community Vote") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r(w)} ${r(h)}" role="img" aria-label="${label}">\n${body}\n</svg>\n`;

const files = {};

// ---------------------------------------------------------------- icons ---
files["icon.svg"] = svg(512, 512, `<g id="icon">${tile(ICON)}</g>`);
// Full-bleed square: iOS and Android round it themselves.
files["icon-square.svg"] = svg(512, 512, `<g id="icon">${tile({ ...ICON, rx: 0 })}</g>`);
// For dark backgrounds (the cocoa header, the admin menu): a cream tile.
files["icon-light.svg"] = svg(512, 512, `<g id="icon">${tile(ICON_LIGHT)}</g>`);
// The mark alone, no tile.
const markOnly = (c, tick) =>
  svg(MARK_BOX.w + 16, MARK_BOX.h + 16, place(-MARK_BOX.x + 8, -MARK_BOX.y + 8, 512, markStrokes(c, tick), "icon"));
files["mark.svg"] = markOnly(ESPRESSO, WINE);
// On wine or cocoa: the icon's own cream and peach.
files["mark-white.svg"] = markOnly(CREAM, PEACH);

// -------------------------------------------------------------- lockups ---
// Horizontal: tile 100 high, caps 40% of the tile, centred on it.
function horizontal(textFill, iconSpec) {
  const T = 100;
  const size = (0.4 * T) / CAP;
  const gap = 0.3 * T;
  const baseline = T / 2 + (CAP * size) / 2;
  const w = wordmark(T + gap, baseline, size, textFill);
  const width = T + gap + textWidth(size) + 2;
  return { width, height: T, body: place(0, 0, T, tile(iconSpec), "icon") + w.svg };
}
const H_DARK = horizontal(ESPRESSO, ICON);
const H_LIGHT = horizontal(CREAM, ICON_LIGHT);
files["logo-horizontal.svg"] = svg(H_DARK.width, H_DARK.height, H_DARK.body);
files["logo-horizontal-white.svg"] = svg(H_LIGHT.width, H_LIGHT.height, H_LIGHT.body);

// Stacked: tile above, the name centred under it.
function stacked(textFill, iconSpec) {
  const T = 160;
  const size = 64;
  const tw = textWidth(size);
  const width = Math.max(T, tw) + 4;
  const top = T + 40;
  const w = wordmark((width - tw) / 2, top + CAP * size, size, textFill);
  const height = top + CAP * size + 0.24 * size;
  return { width, height, body: place((width - T) / 2, 0, T, tile(iconSpec), "icon") + w.svg };
}
const S_DARK = stacked(ESPRESSO, ICON);
const S_LIGHT = stacked(CREAM, ICON_LIGHT);
files["logo-stacked.svg"] = svg(S_DARK.width, S_DARK.height, S_DARK.body);
files["logo-stacked-white.svg"] = svg(S_LIGHT.width, S_LIGHT.height, S_LIGHT.body);

// The skill's combination-mark artboard, 1024 x 512: the horizontal lockup
// centred with 72 of margin on each side.
{
  const k = (1024 - 144) / H_DARK.width;
  const h = H_DARK.height * k;
  files["logo.svg"] = svg(1024, 512, `<g transform="translate(72 ${r((512 - h) / 2)}) scale(${r(k, 5)})">${H_DARK.body}</g>`);
}

for (const [name, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, name), content);
}
// Sizes for the renderer: the lockups keep their aspect ratio.
fs.writeFileSync(
  path.join(OUT, "sizes.json"),
  JSON.stringify({ horizontal: [H_DARK.width, H_DARK.height], stacked: [S_DARK.width, S_DARK.height] }),
);
console.log(Object.keys(files).join("\n"));
console.log("horizontal", r(H_DARK.width), "x", H_DARK.height, "| stacked", r(S_DARK.width), "x", r(S_DARK.height));
