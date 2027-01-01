import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { AtlasHero } from "@/components/AtlasHero";
import { CaseRows, SectionHead } from "@/components/rdx";
import { FeaturedWorks } from "@/components/FeaturedWorks";
import { HomeResearch } from "@/components/HomeResearch";
import { HomeServer } from "@/components/HomeServer";
import { getRecentCases } from "@/lib/cases";
import { profile } from "@/lib/profile";
import { getSiteConfig } from "@/lib/site-config";

/**
 * トップページ。
 *
 * ファーストビューで「Web/AI/ゲームのプロダクト開発」「インフラ運用」
 * 「研究・データ分析」の 3 軸が伝わる構成。
 * 所属・学会名・受賞はトップに出さない（About と Research に置く）。
 *
 * 冒頭の文と図版は AtlasHero、作品は FeaturedWorks、自宅サーバーは HomeServer、
 * 研究は HomeResearch にまとめる。ヘッダーとフッターは
 * 全ページ共通のもの（`__root.tsx`）を使う。
 * 使用技術・層ごとの構成・作品の担当範囲などの細部は下層ページに任せ、ここでは繰り返さない。
 * 表示する事実（作品・運用・研究）は `src/lib/` のデータから出す。
 */
export const Route = createFileRoute("/")({
  head: () => {
    const site = getSiteConfig();
    return {
      links: [{ rel: "canonical", href: site.baseUrl }],
    };
  },
  component: Home,
});

function Home() {
  const { email, links } = profile.contact;

  return (
    <main id="main-content" className="rdx">
      <AtlasHero />
      <FeaturedWorks />

      <HomeServer />
      <HomeResearch />

      {/* --- writing --- */}
      <section className="rdx-wrap rdx-section rdx-deferred" aria-labelledby="rdx-writing-heading">
        <SectionHead id="rdx-writing-heading" title="最近の事例" />
        <CaseRows items={getRecentCases(6)} brief />
        <div className="rdx-foot">
          <Link to="/cases" className="rdx-more">
            すべての事例を見る
          </Link>
        </div>
      </section>

      {/* --- contact --- */}
      <section className="rdx-contact" aria-labelledby="rdx-contact-heading">
        <div className="rdx-wrap">
          <h2 id="rdx-contact-heading" className="rdx-h2">
            連絡先
          </h2>
          {email && (
            <a href={`mailto:${email}`} className="rdx-mail">
              {email}
            </a>
          )}
          <div className="rdx-contact-links">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rdx-more"
              >
                {link.label} {link.handle}
                <span className="sr-only">（新しいタブで開く）</span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
            <Link to="/about" className="rdx-more">
              経歴を見る
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
