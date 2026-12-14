import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { AtlasHero } from "@/components/AtlasHero";
import { Chars, Layers, Pipeline, ResearchPapers, SectionHead, StackRows } from "@/components/rdx";
import { FeaturedWorks } from "@/components/FeaturedWorks";
import { operationFacts } from "@/lib/engineering";
import { profile } from "@/lib/profile";
import { featuredResearch } from "@/lib/research";
import { getSiteConfig } from "@/lib/site-config";
import { useReveal } from "@/lib/use-reveal";
import { pad2 } from "@/lib/format";

/**
 * トップページ。
 *
 * ファーストビューで「Web/AI/ゲームのプロダクト開発」「インフラ運用」
 * 「研究・データ分析」の 3 軸が伝わる構成。
 * 所属・学会名・受賞はトップに出さない（About と Research に置く）。
 *
 * ヒーローの図版と章索引は AtlasHero、作品一覧は FeaturedWorks にまとめる。ヘッダーとフッターは
 * 全ページ共通のもの（`__root.tsx`）を使う。
 * トップ専用の配色は既存の部品トークンを使う。表示する事実（作品・運用・研究）は
 * `src/lib/` のデータから出す。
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
  const ref = useReveal();
  const { email, links } = profile.contact;

  return (
    <main id="main-content" className="rdx rdx-atlas" ref={ref}>
      <AtlasHero />
      <FeaturedWorks />

      {/* --- operate --- */}
      <div className="rdx-band-outer rdx-deferred">
        <section id="operate" className="rdx-band" aria-labelledby="rdx-operate-heading">
          <div className="rdx-wrap">
            <SectionHead
              id="rdx-operate-heading"
              label="02"
              title="デプロイと自宅サーバーの運用"
              description="main に push したものが、自宅の Proxmox 上でそのまま本番に上がります。バックアップも同じ場所で取っています。"
            />

            <Pipeline />

            <div className="rdx-ops">
              <ol className="rdx-ops-facts" data-rv="stagger">
                {operationFacts.map((fact, i) => (
                  <li key={fact.title}>
                    <span className="rdx-mono" aria-hidden="true">
                      {pad2(i + 1)}
                    </span>
                    <h3>{fact.title}</h3>
                    <p>{fact.body}</p>
                  </li>
                ))}
              </ol>

              <div>
                <p className="rdx-layers-title rdx-mono" data-rv>
                  層ごとの構成
                </p>
                <Layers />
              </div>
            </div>

            <div className="rdx-foot" data-rv>
              <span>構成図・バックアップ方針・技術の詳細</span>
              <Link to="/engineering" className="rdx-more">
                Engineering
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* --- research --- */}
      <section id="research" className="rdx-wrap rdx-section rdx-deferred" aria-labelledby="rdx-research-heading">
        <SectionHead
          id="rdx-research-heading"
          label="03"
          title="研究とデータ分析"
          description="時間制約つきのネットワーク制御を強化学習で解く研究を中心に、問題設定・手法・検証結果をまとめています。"
        />
        <ResearchPapers topics={featuredResearch} />
        <div className="rdx-foot" data-rv>
          <span>発表・進行中の研究・公開コード</span>
          <Link to="/research" className="rdx-more">
            Research
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* --- stack --- */}
      <section className="rdx-wrap rdx-section rdx-deferred" aria-labelledby="rdx-stack-heading">
        <SectionHead
          id="rdx-stack-heading"
          label="04"
          title="使用技術"
          description="実際に使った技術だけを、使った場所へのリンク付きで並べています。"
        />
        <StackRows />
      </section>

      {/* --- contact --- */}
      <section className="rdx-wrap rdx-contact" aria-labelledby="rdx-contact-heading">
        <div data-rv>
          <p className="rdx-label rdx-mono">05</p>
          <h2 id="rdx-contact-heading" className="rdx-sr">
            Contact
          </h2>
          {email ? (
            <a href={`mailto:${email}`} className="rdx-mail" aria-label={email}>
              <Chars text={email} />
            </a>
          ) : (
            <Link to="/about" hash="contact" className="rdx-mail">
              Contact
            </Link>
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
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
