#!/usr/bin/env node
/**
 * サイト共通の OGP 画像（public/og-image.png, 1200x630）を生成する。
 *
 *   node scripts/generate-og.mjs
 *
 * ローカルにインストール済みの Geist / Geist Mono / Gen Interface JP フォントと
 * トップと同じ 3 層分解図（AtlasDrawing）を紙・墨・朱の配色で描画し、
 * Google Chrome（playwright-core）で 1200×630 の PNG として書き出す。
 */
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const outPath = resolve(root, "public/og-image.png");

const geistCss = pathToFileURL(
  resolve(root, "node_modules/@fontsource-variable/geist/wght.css"),
).href;
const geistMonoCss = pathToFileURL(
  resolve(root, "node_modules/@fontsource/geist-mono/500.css"),
).href;
const jpCss = pathToFileURL(
  resolve(root, "node_modules/gen-interface-jp/500.css"),
).href;

// AtlasHero と同じノード配置
const nodes = [
  [131, 318], [203, 289], [227, 344], [292, 315], [355, 342],
  [288, 390], [407, 320], [306, 355], [201, 365],
];

const nodesSvg = nodes
  .map(
    ([cx, cy], i) =>
      `<circle cx="${cx}" cy="${cy}" r="${i === 7 ? 9 : 6.2}" stroke="${
        i === 7 ? "var(--accent)" : "currentColor"
      }" fill="${
        i === 7 ? "var(--accent)" : i % 3 ? "var(--bg)" : "currentColor"
      }" stroke-width="2.25" />`,
  )
  .join("");

const rackTicks = [0, 26]
  .map((offset) => {
    const ticks = Array.from({ length: 17 }, (_, i) => `<path d="M${76 + i * 4} 7v8" />`).join("");
    return `<g transform="translate(0 ${offset})" stroke="${offset ? "var(--bg)" : "currentColor"}">
      <path d="M12 11h20m9 0h11" stroke-width="3" />
      ${ticks}
      <circle cx="157" cy="11" r="3" fill="var(--accent)" stroke="none" />
    </g>`;
  })
  .join("");

const html = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<link rel="stylesheet" href="${geistCss}" />
<link rel="stylesheet" href="${geistMonoCss}" />
<link rel="stylesheet" href="${jpCss}" />
<style>
  :root {
    --bg: #f7f6f1;
    --panel: #efeee7;
    --ink: #181a18;
    --soft: #52554f;
    --line: #cfcfc4;
    --accent: #ac331e;
    --atlas-shade: color-mix(in srgb, var(--ink) 8%, var(--bg));
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: var(--bg);
    color: var(--ink);
    font-family: "Geist Variable", "Gen Interface JP", sans-serif;
    font-feature-settings: "halt" 1;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    position: relative;
    width: 1200px;
    height: 630px;
    padding: 58px 72px;
    display: grid;
    grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
    align-items: center;
    gap: 36px;
  }
  .frame-border {
    position: absolute;
    inset: 22px;
    border: 1px solid var(--line);
    pointer-events: none;
  }
  .copy {
    display: flex;
    flex-direction: column;
    height: 100%;
    justify-content: space-between;
  }
  .domain {
    display: flex;
    align-items: center;
    gap: 14px;
    font-family: "Geist Mono", monospace;
    font-size: 18px;
    font-weight: 500;
    color: var(--soft);
    letter-spacing: 0.03em;
  }
  .domain::before {
    content: "";
    width: 28px;
    height: 2.5px;
    background: var(--accent);
  }
  .brand {
    margin-top: 28px;
    font-size: 108px;
    font-weight: 650;
    line-height: 0.95;
    letter-spacing: -0.055em;
    margin-left: -4px;
  }
  .brand span {
    color: var(--accent);
  }
  .lead {
    margin-top: 28px;
    font-size: 24px;
    font-weight: 500;
    line-height: 1.65;
    color: var(--ink);
  }
  .axes {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
    padding-top: 22px;
    border-top: 1px solid var(--ink);
  }
  .axis-no {
    display: block;
    font-family: "Geist Mono", monospace;
    font-size: 14px;
    font-weight: 500;
    color: var(--accent);
    margin-bottom: 4px;
  }
  .axis-name {
    display: block;
    font-size: 22px;
    font-weight: 600;
    letter-spacing: -0.03em;
  }
  .drawing {
    width: 100%;
    height: auto;
    color: var(--ink);
  }
  .drafting { color: var(--soft); opacity: 0.7; }
  .legend { font: 500 14px/1 "Geist Mono", monospace; fill: var(--accent); stroke: none; }
</style>
</head>
<body>
  <div class="canvas">
    <div class="frame-border"></div>
    <div class="copy">
      <div>
        <div class="domain">koshikai.dev</div>
        <div class="brand">koshikai<span>.</span></div>
        <p class="lead">Web アプリを企画から作り、<br />自宅のサーバーで動かしています。</p>
      </div>
      <div class="axes">
        <div><span class="axis-no">01</span><span class="axis-name">Build</span></div>
        <div><span class="axis-no">02</span><span class="axis-name">Operate</span></div>
        <div><span class="axis-no">03</span><span class="axis-name">Research</span></div>
      </div>
    </div>
    <svg class="drawing" viewBox="0 0 540 456" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <pattern id="atlas-hatch" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M-1 1 1-1M0 4 4 0M3 5 5 3" stroke="currentColor" stroke-width=".76" />
        </pattern>
        <pattern id="atlas-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <circle cx="1.4" cy="1.4" r="1.05" fill="currentColor" stroke="none" />
        </pattern>
      </defs>
      <path d="M13 28H527V428H13Z" fill="url(#atlas-grid)" stroke="none" opacity=".2" />
      <g class="drafting" stroke-width="1">
        <path d="M12 28h13m-6.5-6.5v13m497 0v-13M509 28h13M12 428h13m-6.5-6.5v13m497 0v-13M509 428h13" />
        <path d="M89 88v223m372-201v223M300 179v244M250 20v219" stroke-dasharray="4 6" />
      </g>
      <g>
        <path d="m89 318 161-69 211 90-161 69Z" transform="translate(0 19)" fill="url(#atlas-hatch)" stroke="none" opacity=".4" />
        <path d="M89 307v9l211 90 161-69v-9" fill="var(--atlas-shade)" />
        <path d="M300 397v9" />
        <path d="m89 307 161-69 211 90-161 69Z" fill="var(--bg)" />
        <path d="m89 307 161-69 211 90-161 69Z" fill="url(#atlas-grid)" stroke="none" opacity=".35" />
        <g transform="translate(0 -13)">
          <path d="M131 318 203 289 227 344 131 318M203 289 292 315 227 344 201 365 131 318M227 344 288 390 201 365M292 315 355 342 407 320 292 315M306 355 407 320M288 390 355 342 306 355" />
          <path d="M131 318 227 344 306 355 288 390M306 355 292 315" stroke="var(--accent)" stroke-width="4" />
          ${nodesSvg}
        </g>
        <path d="M387 380h65l14 14h23" stroke-width="1" />
        <circle cx="387" cy="380" r="2.8" fill="currentColor" />
        <text class="legend" x="495" y="399">03</text>
      </g>
      <g>
        <path d="M125 189v22l177 76 127-55v-22" fill="var(--bg)" />
        <path d="M302 265v22l127-55v-22Z" fill="url(#atlas-hatch)" />
        <path d="m125 189 127-55 177 76-127 55Z" fill="var(--atlas-shade)" />
        <path d="M125 211v29l177 76 127-55v-29l-127 55Z" fill="currentColor" />
        <path d="M302 287v29l127-55v-29Z" fill="var(--atlas-shade)" />
        <path d="M302 287v29l127-55v-29Z" fill="url(#atlas-hatch)" />
        <g transform="matrix(1 .43 0 1 125 189)" stroke-width="1.4">${rackTicks}</g>
        <path d="m151 189 101-44 151 65-101 44Z" stroke-width="1" />
        <path d="M179 187l68-29m-57 34 68-29m-57 34 68-29m-57 34 68-29m-57 34 68-29" stroke-width="3" />
        <path d="m263 218 64-28 50 21-64 28Z" fill="currentColor" />
        <path d="m278 218 41 17m-27-23 41 17m-27-23 41 17" stroke="var(--bg)" stroke-width="1.6" />
        <path d="M139 245H88l-12-12H52" stroke-width="1" />
        <circle cx="139" cy="245" r="2.8" fill="currentColor" />
        <text class="legend" x="25" y="238">02</text>
      </g>
      <path d="M129 111v46l40 17v13m238-42v37l-51 22" stroke="var(--accent)" stroke-width="2.8" />
      <circle cx="169" cy="187" r="4" fill="var(--accent)" stroke="none" />
      <circle cx="356" cy="204" r="4" fill="var(--accent)" stroke="none" />
      <g>
        <path d="M89 89v8l211 90 161-69v-8" fill="var(--atlas-shade)" />
        <path d="M300 179v8l161-69v-8Z" fill="currentColor" />
        <g transform="matrix(.96 .41 -.96 .41 250 20)">
          <rect width="220" height="168" fill="var(--bg)" stroke-width="2.25" />
          <path d="M0 24h220M45 24v144" />
          <circle cx="12" cy="12" r="3.1" stroke="none" fill="var(--accent)" />
          <circle cx="23" cy="12" r="3.1" stroke="none" fill="currentColor" />
          <circle cx="34" cy="12" r="3.1" stroke="none" fill="currentColor" />
          <path d="M65 12h83M196 12h13" stroke-width="3" />
          <path d="M1 25h43v142H1Z" fill="currentColor" stroke="none" />
          <path d="M11 41h22m-22 13h14m-14 13h20m-20 13h12m-12 71h16" stroke="var(--bg)" stroke-width="3.5" />
          <path d="M60 43h60" stroke-width="5.5" />
          <path d="M60 56h32m8 0h17" stroke-width="2.5" />
          <path d="M158 37h47v19h-47Z" fill="var(--accent)" stroke="none" />
          <path d="M60 75h145v78H60Z" fill="var(--atlas-shade)" />
          <path d="M60 101h145m-145 26h145m-109 26V75m36 78V75m36 78V75" opacity=".28" stroke-width=".9" />
          <path d="m60 138 21-14 23 5 23-31 25 7 28-20 25 8v60H60Z" fill="url(#atlas-hatch)" stroke="none" />
          <path d="m60 138 21-14 23 5 23-31 25 7 28-20 25 8" stroke="var(--accent)" stroke-width="4.5" />
        </g>
        <path d="M408 83h43l14-14h24" stroke-width="1" />
        <circle cx="408" cy="83" r="2.8" fill="currentColor" />
        <text class="legend" x="495" y="74">01</text>
      </g>
    </svg>
  </div>
</body>
</html>`;

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: outPath });
  const size = readFileSync(outPath).length;
  console.log(`Generated ${outPath} (${size} bytes)`);
} finally {
  await browser.close();
}
