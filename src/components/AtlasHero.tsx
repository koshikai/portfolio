import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { AtlasScene, type AtlasChapter } from "@/components/AtlasScene";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { profile } from "@/lib/profile";
import { pad2 } from "@/lib/format";
import "@/styles/atlas-hero.css";

const chapters = [
  { id: "works", title: "Build", caption: "Web・AI・ゲームの個人開発" },
  { id: "operate", title: "Operate", caption: "自宅サーバーの構築と運用" },
  { id: "research", title: "Research", caption: "強化学習によるネットワーク制御" },
] as const;

const nodes = [
  [131, 318], [203, 289], [227, 344], [292, 315], [355, 342],
  [288, 390], [407, 320], [306, 355], [201, 365],
] as const;

/** 3層の分解図。数値や実際のネットワーク構成を示すものではない。 */
function AtlasDrawing() {
  return (
    <svg
      className="atlas-drawing"
      viewBox="0 0 540 456"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern id="atlas-hatch" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M-1 1 1-1M0 4 4 0M3 5 5 3" stroke="currentColor" strokeWidth=".76" />
        </pattern>
        <pattern id="atlas-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <circle cx="1.4" cy="1.4" r="1.05" fill="currentColor" stroke="none" />
        </pattern>
      </defs>

      <path d="M13 28H527V428H13Z" fill="url(#atlas-grid)" stroke="none" opacity=".2" />
      <g className="atlas-drafting" strokeWidth="1">
        <path d="M12 28h13m-6.5-6.5v13m497 0v-13M509 28h13M12 428h13m-6.5-6.5v13m497 0v-13M509 428h13" />
        <path d="M89 88v223m372-201v223M300 179v244M250 20v219" strokeDasharray="4 6" />
      </g>

      <g className="atlas-stage atlas-stage--research">
        <path d="m89 318 161-69 211 90-161 69Z" transform="translate(0 19)" fill="url(#atlas-hatch)" stroke="none" opacity=".4" />
        <path d="M89 307v9l211 90 161-69v-9" fill="var(--atlas-shade)" />
        <path d="M300 397v9" />
        <path d="m89 307 161-69 211 90-161 69Z" fill="var(--bg)" />
        <path d="m89 307 161-69 211 90-161 69Z" fill="url(#atlas-grid)" stroke="none" opacity=".35" />
        <g transform="translate(0 -13)">
          <path d="M131 318 203 289 227 344 131 318M203 289 292 315 227 344 201 365 131 318M227 344 288 390 201 365M292 315 355 342 407 320 292 315M306 355 407 320M288 390 355 342 306 355" />
          <path d="M131 318 227 344 306 355 288 390M306 355 292 315" stroke="var(--accent)" strokeWidth="4" />
          {nodes.map(([cx, cy], i) => (
            <circle
              key={cx}
              cx={cx}
              cy={cy}
              r={i === 7 ? 9 : 6.2}
              stroke={i === 7 ? "var(--accent)" : "currentColor"}
              fill={i === 7 ? "var(--accent)" : i % 3 ? "var(--bg)" : "currentColor"}
              strokeWidth="2.25"
            />
          ))}
        </g>
        <path d="M387 380h65l14 14h23" strokeWidth="1" />
        <circle cx="387" cy="380" r="2.8" fill="currentColor" />
        <text className="atlas-legend" x="495" y="399">03</text>
      </g>

      <g className="atlas-stage atlas-stage--operate">
        <path d="M125 189v22l177 76 127-55v-22" fill="var(--bg)" />
        <path d="M302 265v22l127-55v-22Z" fill="url(#atlas-hatch)" />
        <path d="m125 189 127-55 177 76-127 55Z" fill="var(--atlas-shade)" />
        <path d="M125 211v29l177 76 127-55v-29l-127 55Z" fill="currentColor" />
        <path d="M302 287v29l127-55v-29Z" fill="var(--atlas-shade)" />
        <path d="M302 287v29l127-55v-29Z" fill="url(#atlas-hatch)" />
        <g transform="matrix(1 .43 0 1 125 189)" strokeWidth="1.4">
          {[0, 26].map((offset) => (
            <g key={offset} transform={`translate(0 ${offset})`} stroke={offset ? "var(--bg)" : "currentColor"}>
              <path d="M12 11h20m9 0h11" strokeWidth="3" />
              {Array.from({ length: 17 }, (_, i) => (
                <path key={i} d={`M${76 + i * 4} 7v8`} />
              ))}
              <circle cx="157" cy="11" r="3" fill="var(--accent)" stroke="none" />
            </g>
          ))}
        </g>
        <path d="m151 189 101-44 151 65-101 44Z" strokeWidth="1" />
        <path d="M179 187l68-29m-57 34 68-29m-57 34 68-29m-57 34 68-29m-57 34 68-29" strokeWidth="3" />
        <path d="m263 218 64-28 50 21-64 28Z" fill="currentColor" />
        <path d="m278 218 41 17m-27-23 41 17m-27-23 41 17" stroke="var(--bg)" strokeWidth="1.6" />
        <path d="M139 245H88l-12-12H52" strokeWidth="1" />
        <circle cx="139" cy="245" r="2.8" fill="currentColor" />
        <text className="atlas-legend" x="25" y="238">02</text>
      </g>

      <path d="M129 111v46l40 17v13m238-42v37l-51 22" stroke="var(--accent)" strokeWidth="2.8" />
      <circle cx="169" cy="187" r="4" fill="var(--accent)" stroke="none" />
      <circle cx="356" cy="204" r="4" fill="var(--accent)" stroke="none" />

      <g className="atlas-stage atlas-stage--works">
        <path d="M89 89v8l211 90 161-69v-8" fill="var(--atlas-shade)" />
        <path d="M300 179v8l161-69v-8Z" fill="currentColor" />
        <g transform="matrix(.96 .41 -.96 .41 250 20)">
          <rect width="220" height="168" fill="var(--bg)" strokeWidth="2.25" />
          <path d="M0 24h220M45 24v144" />
          {[12, 23, 34].map((cx) => (
            <circle key={cx} cx={cx} cy="12" r="3.1" stroke="none" fill={cx === 12 ? "var(--accent)" : "currentColor"} />
          ))}
          <path d="M65 12h83M196 12h13" strokeWidth="3" />
          <path d="M1 25h43v142H1Z" fill="currentColor" stroke="none" />
          <path d="M11 41h22m-22 13h14m-14 13h20m-20 13h12m-12 71h16" stroke="var(--bg)" strokeWidth="3.5" />
          <path d="M60 43h60" strokeWidth="5.5" />
          <path d="M60 56h32m8 0h17" strokeWidth="2.5" />
          <path d="M158 37h47v19h-47Z" fill="var(--accent)" stroke="none" />
          <path d="M60 75h145v78H60Z" fill="var(--atlas-shade)" />
          <path d="M60 101h145m-145 26h145m-109 26V75m36 78V75m36 78V75" opacity=".28" strokeWidth=".9" />
          <path d="m60 138 21-14 23 5 23-31 25 7 28-20 25 8v60H60Z" fill="url(#atlas-hatch)" stroke="none" />
          <path d="m60 138 21-14 23 5 23-31 25 7 28-20 25 8" stroke="var(--accent)" strokeWidth="4.5" />
        </g>
        <path d="M408 83h43l14-14h24" strokeWidth="1" />
        <circle cx="408" cy="83" r="2.8" fill="currentColor" />
        <text className="atlas-legend" x="495" y="74">01</text>
      </g>
    </svg>
  );
}

export function AtlasHero() {
  const [hover, setHover] = useState<AtlasChapter>(null);
  const [focus, setFocus] = useState<AtlasChapter>(null);
  return (
    <section className="rdx-wrap atlas-hero" aria-labelledby="rdx-hero-heading">
      <div className="atlas-spread">
        <div className="atlas-copy">
          <p className="atlas-role rdx-mono">{profile.role}</p>
          <h1 id="rdx-hero-heading" className="atlas-name">
            {profile.name}<span aria-hidden="true">.</span>
          </h1>
          <p className="atlas-lead">
            {profile.lead.split(/(?<=。)/).map((sentence) => <span key={sentence}>{sentence}</span>)}
          </p>
          <div className="atlas-actions">
            <Link to="/works" className="atlas-primary">
              作品を見る <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <a href="https://github.com/koshikai" target="_blank" rel="noopener noreferrer" className="atlas-github">
              GitHub<span className="sr-only">（新しいタブで開く）</span><ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
        <AtlasScene fallback={<AtlasDrawing />} chapter={hover ?? focus} />
      </div>
      <nav aria-label="3つの軸">
        <ul className="atlas-index">
          {chapters.map(({ id, title, caption }, i) => (
            <li key={id}>
              <a
                className="atlas-row"
                href={`#${id}`}
                onPointerEnter={(event) => { if (event.pointerType !== "touch") setHover(id); }}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setFocus(id)}
                onBlur={() => setFocus(null)}
              >
                <span className="atlas-number rdx-mono">{pad2(i + 1)}</span>
                <span className="atlas-chapter">{title}</span>
                <span className="atlas-caption">{caption}</span>
                <ArrowDown aria-hidden="true" size={20} strokeWidth={1.6} />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
