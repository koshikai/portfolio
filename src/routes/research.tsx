import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { CaseRows, ResearchPapers, SectionHead } from "@/components/rdx";
import { getCasesByAxis } from "@/lib/cases";
import { pageHead } from "@/lib/metadata";
import { publications, researchCode, researchTopics } from "@/lib/research";

export const Route = createFileRoute("/research")({
  head: () =>
    pageHead({
      title: "Research",
      description:
        "強化学習によるネットワーク制御と、データ分析の取り組み。問題設定・手法・検証結果を分けてまとめています。",
      path: "/research",
    }),
  component: ResearchPage,
});

const figureAlt =
  "Wnt5a モデルの制御結果。上段は目標集合へのハミング距離が時刻 2 で 0 になり、10 ステップ目まで維持される様子、下段は各時刻に遮断したエッジを示すヒートマップ。";

const PUBLICATION_STATUS = { presented: "発表済み", accepted: "採択" } as const;
const TOPIC_STATUS = {
  completed: "完了",
  "in-progress": "進行中",
  paused: "保留",
} as const;

/**
 * 研究とデータ分析。トップと同じ部品（`.rdx`）で組む。
 * 発表の見出しは `#publications-heading` で、About の経歴欄から飛んでくる。
 */
function ResearchPage() {
  const researchCases = getCasesByAxis("research");

  return (
    <main id="main-content" className="rdx">
      <div className="rdx-wrap rdx-page-hero">
        <SectionHead as="h1" title="研究とデータ分析" />
        <nav aria-label="研究テーマの目次">
          <ol className="rdx-index">
            {researchTopics.map((topic) => {
              return (
                <li key={topic.slug}>
                  <a href={`#${topic.slug}`} className="rdx-index-row">
                    <span className="rdx-index-name">{topic.title}</span>
                    <span className="rdx-index-desc">{topic.context}</span>
                    <span className="rdx-index-meta">{TOPIC_STATUS[topic.status]}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      <section className="rdx-wrap rdx-section" aria-labelledby="topics-heading">
        <SectionHead id="topics-heading" title="研究テーマ" />
        <ResearchPapers topics={researchTopics} />

        <figure className="rdx-figure">
          <div className="rdx-figure-media">
            <img
              src="/images/research/trajectory-recovery-light.webp?v=2"
              alt={figureAlt}
              width={2081}
              height={1535}
              loading="lazy"
              decoding="async"
              className="rdx-theme-light"
            />
            <img
              src="/images/research/trajectory-recovery-dark.webp?v=2"
              alt=""
              aria-hidden="true"
              width={2081}
              height={1535}
              loading="lazy"
              decoding="async"
              className="rdx-theme-dark"
            />
          </div>
          <figcaption>
            <p>
              学習した方策による制御の実行例。上段は目標集合（2 つのアトラクタ状態）へのハミング距離で、
              時刻 2 に 0 へ到達し、到達期限の 7 ステップを超えて 10 ステップ目まで維持されている。
              下段は各時刻に遮断したエッジで、<span className="rdx-figure-mark">緑のマス</span>が介入を表す。
              休薬 2 ステップの制約下で、全 128 初期状態（128/128、未発表の最新結果）を目標集合へ導いた。学会発表では制御可能な 96 状態（96/96）を報告している。
            </p>
          </figcaption>
        </figure>
      </section>

      <section className="rdx-wrap rdx-section" aria-labelledby="publications-heading">
        <SectionHead id="publications-heading" title="発表" />
        <ul className="rdx-pubs">
          {publications.map((pub) => (
            <li key={pub.title}>
              <span className="rdx-pub-date">{pub.date}</span>
              <div>
                <h3>{pub.title}</h3>
                <p>
                  {pub.venue} · {pub.format} · {PUBLICATION_STATUS[pub.status]}
                  {pub.award && <b> · {pub.award}</b>}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <div className="rdx-foot">
          <a href={researchCode.href} target="_blank" rel="noopener noreferrer" className="rdx-more">
            {researchCode.description}
            <span className="sr-only">（新しいタブで開く）</span>
            <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="rdx-wrap rdx-section" aria-labelledby="research-cases">
        <SectionHead id="research-cases" title="研究・分析の事例" />
        <CaseRows items={researchCases} />
        <div className="rdx-foot">
          <Link to="/cases" className="rdx-more">
            すべての事例
          </Link>
        </div>
      </section>
    </main>
  );
}
