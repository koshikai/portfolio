import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { CaseRows, SectionHead } from "@/components/rdx";
import { ControlRun, LiftBars } from "@/components/ResearchFigures";
import { getCasesByAxis } from "@/lib/cases";
import { pageHead } from "@/lib/metadata";
import { publications, researchCode, researchTopics, type ResearchTopic } from "@/lib/research";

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

const PUBLICATION_STATUS = { presented: "発表済み", accepted: "採択" } as const;
const TOPIC_STATUS = {
  completed: "完了",
  "in-progress": "進行中",
  paused: "保留",
} as const;

/** 研究 1 件。数値があるものは大きく出し、図を添える。続けて課題・手法・結果を横に並べる */
function Topic({ topic }: { topic: ResearchTopic }) {
  const { metric } = topic;
  const isRail = topic.slug === "winter-rail-risk";

  return (
    <article id={topic.slug} className="rdx-topic" aria-labelledby={`${topic.slug}-heading`}>
      <h2 id={`${topic.slug}-heading`} className="rdx-h2">
        {topic.title}
      </h2>

      {metric && (
        <div className="rdx-topic-result">
          <p className="rdx-topic-number">{metric.value}</p>
          {isRail ? <LiftBars /> : <p className="rdx-topic-claim">{metric.claim}</p>}
        </div>
      )}
      {metric && isRail && <p className="rdx-topic-claim">{metric.claim}</p>}
      {topic.slug === "bn-edge-removal" && <ControlRun />}

      <dl className="rdx-topic-text">
        <div>
          <dt>課題</dt>
          <dd>{topic.problem}</dd>
        </div>
        <div>
          <dt>手法</dt>
          <dd>{topic.method}</dd>
        </div>
        <div>
          <dt>結果</dt>
          <dd>{topic.result}</dd>
        </div>
      </dl>

      <div className="rdx-topic-meta">
        <p>
          {topic.context}・{TOPIC_STATUS[topic.status]}
        </p>
        <p>{topic.tags.join("、")}</p>
        {topic.caseSlug && (
          <Link to="/cases/$slug" params={{ slug: topic.caseSlug }} className="rdx-more">
            進め方を読む
            <span className="sr-only">：{topic.title}</span>
          </Link>
        )}
      </div>
    </article>
  );
}

/**
 * 研究とデータ分析。題のすぐ下から研究を 1 件ずつ見せる。
 * 各研究の id は slug、発表の見出しは `#publications-heading`（About の経歴欄から飛んでくる）。
 */
function ResearchPage() {
  const researchCases = getCasesByAxis("research");

  return (
    <main id="main-content" className="rdx">
      <div className="rdx-wrap rdx-page-hero">
        <SectionHead as="h1" title="研究とデータ分析" />
        <div className="rdx-research">
          {researchTopics.map((topic) => (
            <Topic key={topic.slug} topic={topic} />
          ))}
        </div>
      </div>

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
        <CaseRows items={researchCases} brief />
        <div className="rdx-foot">
          <Link to="/cases" className="rdx-more">
            すべての事例
          </Link>
        </div>
      </section>
    </main>
  );
}
