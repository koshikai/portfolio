#!/usr/bin/env node
/**
 * 作品のスクリーンショットを撮り、/works 用の WebP を作る。
 *
 *   node scripts/capture-screenshot.mjs <url> <name>
 *   例: node scripts/capture-screenshot.mjs https://gallery.koshikai.dev/ karigallery
 *
 * 出力: public/images/projects/<name>-{light,dark}-{desktop,mobile}.webp
 *   - desktop: 1424×900 の画面を 2 倍で撮り、2288×1446 に縮小（表示枠は最大 1,144px 幅）
 *   - mobile:  390×844 の画面を 3 倍で撮る（1170×2532）
 * 撮り直したら src/lib/works.ts の width / height を合わせ、
 * 同じファイル名で差し替えた場合は ?v= を上げる（Cloudflare が 4 時間キャッシュするため）。
 *
 * 必要なもの:
 *   - Google Chrome（playwright-core の channel: "chrome" で起動する。ブラウザのダウンロードはしない）
 *   - ffmpeg（libwebp 付き）。PATH に入っていること
 *   - Node で実行する。Windows では Bun から Playwright を動かすと固まる
 *
 * テーマは prefers-color-scheme と localStorage("theme") の両方で指定する。
 * 入場アニメーションが終わるまで待ち、続いているアニメーションは止めてから撮る
 * （途中で撮ると流れる文字が切れたり、要素が半透明のまま写る）。
 */
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [url, name] = process.argv.slice(2);
if (!url || !name) {
  console.error("usage: node scripts/capture-screenshot.mjs <url> <name>");
  process.exit(1);
}

const outDir = resolve(import.meta.dirname, "../public/images/projects");
const workDir = mkdtempSync(join(tmpdir(), "capture-"));
const WEBP_QUALITY = "88";

const devices = [
  { id: "desktop", viewport: { width: 1424, height: 900 }, dpr: 2, mobile: false, scaleTo: 2288 },
  { id: "mobile", viewport: { width: 390, height: 844 }, dpr: 3, mobile: true },
];
const schemes = ["light", "dark"];

const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const device of devices) {
    for (const scheme of schemes) {
      const ctx = await browser.newContext({
        viewport: device.viewport,
        deviceScaleFactor: device.dpr,
        isMobile: device.mobile,
        hasTouch: device.mobile,
        colorScheme: scheme,
        locale: "ja-JP",
      });
      await ctx.addInitScript((s) => localStorage.setItem("theme", s), scheme);
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: "load", timeout: 30_000 });
      await page.evaluate(() => document.fonts.ready);
      // 画面内の画像だけ待つ。画面外の lazy 画像は読み込まれないので、待つと終わらない
      await page.evaluate(() =>
        Promise.race([
          Promise.all(
            [...document.images]
              .filter((img) => !img.complete && img.getBoundingClientRect().top < innerHeight)
              .map((img) => new Promise((r) => { img.onload = img.onerror = r; })),
          ),
          new Promise((r) => setTimeout(r, 15_000)),
        ]),
      );
      await page.waitForTimeout(4_000);
      await page.evaluate(() => {
        for (const anim of document.getAnimations()) {
          const end = anim.effect?.getComputedTiming().endTime;
          if (Number.isFinite(end)) anim.finish();
          else anim.pause();
        }
        const style = document.createElement("style");
        style.textContent = "html{scrollbar-width:none}::-webkit-scrollbar{display:none}";
        document.head.append(style);
      });
      await page.waitForTimeout(300);

      const png = join(workDir, `${scheme}-${device.id}.png`);
      await page.screenshot({ path: png });
      await ctx.close();

      const webp = join(outDir, `${name}-${scheme}-${device.id}.webp`);
      execFileSync("ffmpeg", [
        "-loglevel", "error", "-y", "-i", png,
        ...(device.scaleTo ? ["-vf", `scale=${device.scaleTo}:-2:flags=lanczos`] : []),
        "-c:v", "libwebp", "-quality", WEBP_QUALITY, "-preset", "picture", "-compression_level", "6",
        webp,
      ]);
      console.log(webp);
    }
  }
} finally {
  await browser.close();
  rmSync(workDir, { recursive: true, force: true });
}
