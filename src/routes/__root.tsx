import type { ReactNode } from "react";
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
  Link,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";

// フォントとグローバルCSS
import "@fontsource-variable/geist/wght.css";
import "gen-interface-jp/400.css";
import "gen-interface-jp/500.css";
import "gen-interface-jp/700.css";
import "@fontsource/geist-mono/400.css";
import "@fontsource/geist-mono/500.css";
import "../styles/globals.css";
import "../styles/site-chrome.css";
import "../styles/rdx.css";

import { getSiteConfig } from "@/lib/site-config";
import { pad2 } from "@/lib/format";
import { primaryNav } from "@/lib/navigation";
import { useReveal } from "@/lib/use-reveal";
import { useRouteFocus } from "@/lib/use-route-focus";
import { Footer } from "@/components/Footer";
import { SectionHead } from "@/components/rdx";
import { SiteHeader } from "@/components/SiteHeader";

// ライトが既定。明示的にダークを選んだ人だけ、描画前に dark クラスを付け、color-scheme meta を更新する。
// あわせてブラウザ内 AI エージェント向けに WebMCP (document.modelContext / navigator.modelContext) ツールを登録する。
const themeInitScript = `
document.documentElement.classList.add("js");
try {
  if (localStorage.getItem("theme") === "dark") {
    document.documentElement.classList.add("dark");
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = "dark";
    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = "#181a17";
  }

  var modelCtx =
    (typeof document !== "undefined" ? document.modelContext : undefined) ||
    (typeof navigator !== "undefined" ? navigator.modelContext : undefined);
  if (modelCtx && typeof modelCtx.registerTool === "function") {
    var abortCtrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var regOpts = abortCtrl ? { signal: abortCtrl.signal } : undefined;
    var tools = [
      {
        name: "get_portfolio_overview",
        description: "Get an overview of koshikai.dev portfolio (featured works, engineering stack, research topics, and agent discovery endpoints).",
        inputSchema: {
          type: "object",
          properties: {},
        },
        annotations: { readOnlyHint: true },
        execute: async function () {
          return {
            name: "koshikai.dev",
            url: window.location.origin,
            description: "Web アプリを企画から作り、自宅のサーバーで動かしています。研究は強化学習によるネットワーク制御です。",
            axes: ["Build (/works)", "Operate (/engineering)", "Research (/research)"],
            featuredWorks: ["Smoke it.", "KariGallery", "Turbo Circuit"],
            discovery: {
              apiCatalog: "/.well-known/api-catalog",
              mcpServerCard: "/.well-known/mcp/server-card.json",
              agentSkills: "/.well-known/agent-skills/index.json",
              aiCatalog: "/.well-known/ai-catalog.json",
              authMd: "/auth.md",
            },
          };
        },
      },
      {
        name: "navigate_to_page",
        description: "Navigate to a main page or case study on koshikai.dev (/, /works, /engineering, /research, /about, /cases).",
        inputSchema: {
          type: "object",
          properties: {
            path: {
              type: "string",
              enum: ["/", "/works", "/engineering", "/research", "/about", "/cases"],
              description: "Target route path on koshikai.dev",
            },
          },
          required: ["path"],
        },
        execute: async function (params) {
          var target = params && typeof params.path === "string" ? params.path : "/";
          window.location.assign(target);
          return { navigated: true, path: target };
        },
      },
      {
        name: "get_health_status",
        description: "Check the health status of koshikai.dev (/healthz).",
        inputSchema: {
          type: "object",
          properties: {},
        },
        annotations: { readOnlyHint: true },
        execute: async function () {
          var res = await fetch("/healthz", { headers: { Accept: "application/json" } });
          return await res.json();
        },
      },
    ];
    for (var i = 0; i < tools.length; i++) {
      try {
        Promise.resolve(
          regOpts ? modelCtx.registerTool(tools[i], regOpts) : modelCtx.registerTool(tools[i])
        ).catch(function () {});
      } catch (_) {}
    }
    window.addEventListener("pagehide", function () {
      if (abortCtrl) abortCtrl.abort();
    }, { once: true });
  }
} catch {}
`;

export const Route = createRootRoute({
  head: () => {
    const site = getSiteConfig();
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "text-scale", content: "scale" },
        { name: "color-scheme", content: "light" },
        { name: "theme-color", content: "#f7f6f1" },
        { title: site.title },
        { name: "description", content: site.description },
        { name: "keywords", content: site.keywords.join(", ") },
        { property: "og:title", content: site.title },
        { property: "og:description", content: site.description },
        { property: "og:url", content: site.baseUrl },
        { property: "og:site_name", content: site.name },
        { property: "og:locale", content: site.locale },
        { property: "og:type", content: "website" },
        { property: "og:image", content: site.ogImage },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: site.ogImageAlt },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: site.twitterTitle },
        { name: "twitter:description", content: site.description },
        { name: "twitter:image", content: site.ogImage },
        { name: "twitter:creator", content: site.twitterHandle },
      ],
      links: [
        // アイコン差し替え時は v を上げる（Cloudflare 4 時間キャッシュ・ブラウザ・検索エンジンの再取得対策）
        { rel: "icon", href: "/favicon.ico?v=2", sizes: "any" },
        { rel: "icon", type: "image/png", sizes: "512x512", href: "/icon.png?v=2" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-icon.png?v=2" },
        { rel: "manifest", href: "/manifest.json?v=2" },
        { rel: "api-catalog", href: "/.well-known/api-catalog" },
        { rel: "ai-catalog", href: "/.well-known/ai-catalog.json" },
        { rel: "service-desc", href: "/.well-known/mcp/server-card.json" },
        { rel: "describedby", href: "/.well-known/agent-skills/index.json" },
      ],
    };
  },
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: RootErrorComponent,
});

function RootComponent() {
  useRouteFocus();
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

/** 404 とエラーで共通の、行き先の一覧 */
function Destinations() {
  const rows = [{ label: "トップ", href: "/" }, ...primaryNav, { label: "Cases", href: "/cases" }];
  return (
    <nav aria-label="行き先">
      <ol className="rdx-index" data-rv="stagger">
        {rows.map((row, i) => (
          <li key={row.href}>
            <Link to={row.href} className="rdx-index-row">
              <span className="rdx-index-no rdx-mono">{pad2(i + 1)}</span>
              <span className="rdx-index-name">{row.label}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function NotFoundComponent() {
  const ref = useReveal<HTMLElement>();
  return (
    <main id="main-content" className="rdx" ref={ref}>
      <div className="rdx-wrap rdx-page-hero">
        <SectionHead
          as="h1"
          label="404"
          title="ページが見つかりません"
          description="URL を確認するか、下の一覧から目的のページへ進んでください。"
        />
        <Destinations />
      </div>
    </main>
  );
}

function RootErrorComponent({ error, reset }: ErrorComponentProps) {
  const ref = useReveal<HTMLElement>();
  return (
    <RootDocument>
      <main id="main-content" className="rdx" ref={ref}>
        <div className="rdx-wrap rdx-page-hero" role="alert">
          <SectionHead
            as="h1"
            label="Error"
            title="問題が発生しました"
            description="予期しないエラーが発生しました。再試行するか、下の一覧からやり直してください。"
          />
          {import.meta.env.DEV && error instanceof Error && (
            <pre className="rdx-mono rdx-error-detail">{error.message}</pre>
          )}
          <div className="rdx-cta rdx-error-actions">
            <button type="button" onClick={reset} className="rdx-btn">
              <RefreshCw aria-hidden="true" />
              再試行
            </button>
          </div>
          <Destinations />
        </div>
      </main>
    </RootDocument>
  );
}
function RootDocument({ children }: { children: ReactNode }) {
  const site = getSiteConfig();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "koshikai.dev",
      alternateName: ["koshikai"],
      url: site.baseUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: "koshikai",
      url: site.baseUrl,
      jobTitle: "Software Engineer",
      description: site.description,
      sameAs: ["https://github.com/koshikai", "https://x.com/siywyk"],
      knowsAbout: [
        "TypeScript",
        "React",
        "TanStack Start",
        "Next.js",
        "Python",
        "PostgreSQL",
        "Docker",
        "Proxmox",
        "CI/CD",
        "LLM",
        "MCP",
        "Reinforcement Learning",
      ],
    },
  ];

  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded focus:border focus:border-border focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:outline-2 focus:outline-accent"
        >
          メインコンテンツへスキップ
        </a>
        <div className="site-progress" aria-hidden="true" />
        <div className="flex min-h-dvh flex-col">
          <SiteHeader />
          <div className="site-body flex flex-1 flex-col">{children}</div>
          <Footer />
        </div>
        <Scripts />
      </body>
    </html>
  );
}
