// Records the ad video (video/video.html) frame by frame, in English and
// Greek, in the three shapes YouTube and Google Ads take: 16:9, 1:1 and 9:16.
// Each frame is drawn at its exact time, so the motion is smooth whatever the
// machine's speed. Output: logos/export/video/community-vote-<lang>-<shape>
// .webm (VP9) or, with --mp4, .mp4 (H.264). Silent; YouTube adds music from
// its audio library if wanted.
//
//   node logos/tools/video.mjs                # all six, WebM
//   node logos/tools/video.mjs --mp4          # all six, MP4 (macOS)
//   node logos/tools/video.mjs --mp4 en 16x9  # one
//
// WebM: FFMPEG names an ffmpeg binary; by default the one Playwright ships,
// which can write VP9. MP4: the macOS H.264 encoder through video/mp4.swift
// (needs Swift, part of the Xcode command line tools). CHROMIUM_PATH: as for
// render.mjs.
import { createRequire } from "node:module";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(new URL("../../package.json", import.meta.url));
const { chromium } = require("@playwright/test");

const OUT = fileURLToPath(new URL("../export/video", import.meta.url));
const PAGE = pathToFileURL(fileURLToPath(new URL("./video/video.html", import.meta.url))).href;
const MP4_SOURCE = fileURLToPath(new URL("./video/mp4.swift", import.meta.url));
const FPS = 30;
const SHAPES = {
  "16x9": ["landscape", 1920, 1080],
  "1x1": ["square", 1080, 1080],
  "9x16": ["portrait", 1080, 1920],
};

function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  const cache = join(homedir(), "Library/Caches/ms-playwright");
  const dir = existsSync(cache) ? readdirSync(cache).find((d) => d.startsWith("ffmpeg")) : null;
  const bin = dir && ["ffmpeg-mac", "ffmpeg-linux", "ffmpeg"].map((b) => join(cache, dir, b)).find(existsSync);
  if (!bin) throw new Error("No ffmpeg: set FFMPEG, or run pnpm exec playwright install ffmpeg");
  return bin;
}

const args = process.argv.slice(2);
const mp4 = args.includes("--mp4");
const [onlyLang, onlyShape] = args.filter((a) => !a.startsWith("--"));
const langs = onlyLang ? [onlyLang] : ["en", "el"];
const shapes = onlyShape ? [onlyShape] : Object.keys(SHAPES);
mkdirSync(OUT, { recursive: true });

// MP4: build the encoder once, frames go to a scratch folder per video.
const work = mp4 ? mkdtempSync(join(tmpdir(), "cv-video-")) : null;
const mp4Encoder = mp4 ? join(work, "mp4") : null;
if (mp4) execFileSync("swiftc", ["-O", MP4_SOURCE, "-o", mp4Encoder], { stdio: "inherit" });
const ffmpeg = mp4 ? null : findFfmpeg();

/** A sink for one video's frames: write(jpeg) for each, then finish(). */
function encoder(file, width, height) {
  if (mp4) {
    const frames = mkdtempSync(join(work, "frames-"));
    let n = 0;
    return {
      write: async (jpeg) => writeFileSync(join(frames, `${String(n++).padStart(5, "0")}.jpg`), jpeg),
      finish: async () => {
        execFileSync(mp4Encoder, [frames, String(FPS), String(width), String(height), file], { stdio: ["ignore", "ignore", "inherit"] });
        rmSync(frames, { recursive: true, force: true });
      },
    };
  }
  const enc = spawn(ffmpeg, [
    "-y", "-loglevel", "error",
    "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "pipe:0",
    "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "24", "-deadline", "good", "-cpu-used", "2",
    "-row-mt", "1", "-pix_fmt", "yuv420p", "-an", file,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((resolve, reject) =>
    enc.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))));
  return {
    write: async (jpeg) => {
      if (!enc.stdin.write(jpeg)) await new Promise((r) => enc.stdin.once("drain", r));
    },
    finish: async () => {
      enc.stdin.end();
      await done;
    },
  };
}

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);

try {
  for (const lang of langs) {
    for (const shape of shapes) {
      const [format, width, height] = SHAPES[shape];
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(`${PAGE}?f=${format}&lang=${lang}`);
      await page.evaluate(() => window.ready);
      const duration = await page.evaluate(() => window.DURATION);
      const file = join(OUT, `community-vote-${lang}-${shape}.${mp4 ? "mp4" : "webm"}`);
      const sink = encoder(file, width, height);

      const frames = Math.round(duration * FPS);
      for (let i = 0; i < frames; i++) {
        await page.evaluate((t) => window.render(t), i / FPS);
        await sink.write(await page.screenshot({ type: "jpeg", quality: 95 }));
      }
      await sink.finish();
      await page.close();
      console.log(file);
    }
  }
} finally {
  await browser.close();
  if (work) rmSync(work, { recursive: true, force: true });
}
