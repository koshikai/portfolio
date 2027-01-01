import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Pause, Play } from "lucide-react";
import type { CaseItem } from "@/lib/cases";
import { capabilities, homelabLayers, pipelineSteps } from "@/lib/engineering";
import type { ResearchTopic } from "@/lib/research";

/**
 * トップと下層ページで共有する部品。見た目は `styles/rdx.css` の `.rdx` 配下。
 * どれも `<main className="rdx">` の内側で使う。
 */

/** 繰り返し動く表現を止める・再開するボタン（WCAG 2.2.2） */
export function MotionToggle({
  paused,
  onToggle,
  label,
}: {
  paused: boolean;
  onToggle: () => void;
  /** 何の動きか。読み上げ名に使う */
  label: string;
}) {
  return (
    <button
      type="button"
      className="rdx-motion-btn"
      aria-label={`${label}の動きを${paused ? "再生" : "停止"}`}
      onClick={onToggle}
    >
      {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
    </button>
  );
}

/** セクションの見出し。ページ冒頭では `as="h1"` で同じ形を使う */
export function SectionHead({
  id,
  title,
  as: Heading = "h2",
  small = false,
}: {
  id?: string;
  title: string;
  as?: "h1" | "h2";
  /** 題が長いとき（記事の題など）の小さい版 */
  small?: boolean;
}) {
  const className = [
    "rdx-head",
    Heading === "h1" && "rdx-head--page",
    small && "rdx-head--small",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className}>
      <Heading id={id} className="rdx-h2">
        {title}
      </Heading>
    </div>
  );
}

/** 事例を行で並べる一覧。brief なら題と日付だけにする */
export function CaseRows({ items, brief = false }: { items: CaseItem[]; brief?: boolean }) {
  return (
    <ul className="rdx-cases">
      {items.map((item) => (
        <li key={item.slug}>
          <Link to="/cases/$slug" params={{ slug: item.slug }} className="rdx-case">
            <h3>{item.title}</h3>
            {!brief && <p className="rdx-case-sum">{item.summary}</p>}
            <time className="rdx-case-date" dateTime={item.publishedAt}>
              {item.publishedAt}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  );
}

type HealthProbe =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "ok"; status: number; body: string; ms: number }
  | { state: "error"; message: string };

/** このサイトの配信経路。`anchor` を付けると `#pipeline` の行き先になる */
export function Pipeline({ anchor = false }: { anchor?: boolean }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [probe, setProbe] = useState<HealthProbe>({ state: "idle" });
  const [paused, setPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const activeStep = activeIndex !== null ? pipelineSteps[activeIndex] : null;

  // 画面に入っている間だけ信号を流す
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting));
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const runHealthProbe = useCallback(async () => {
    setProbe({ state: "loading" });
    const start = performance.now();
    try {
      const res = await fetch("/healthz", {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      const text = await res.text();
      const ms = Math.max(1, Math.round(performance.now() - start));
      if (!res.ok) {
        setProbe({ state: "error", message: `HTTP ${res.status}` });
        return;
      }
      setProbe({ state: "ok", status: res.status, body: text, ms });
    } catch {
      setProbe({ state: "error", message: "接続に失敗しました" });
    }
  }, []);

  const selectStep = (index: number) => {
    const next = activeIndex === index ? null : index;
    setActiveIndex(next);
    if (next !== null && pipelineSteps[next]?.isHealthcheck) {
      void runHealthProbe();
    }
  };

  return (
    <div
      id={anchor ? "pipeline" : undefined}
      ref={rootRef}
      className="rdx-pipe"
      data-paused={paused ? "" : undefined}
      data-offscreen={offscreen ? "" : undefined}
    >
      <div className="rdx-pipe-head">
        <h3 className="rdx-sub">このサイトの配信経路</h3>
        <MotionToggle paused={paused} onToggle={() => setPaused((p) => !p)} label="配信経路" />
      </div>
      <ol className="rdx-pipe-steps">
        {pipelineSteps.map((step, i) => {
          const isSelected = activeIndex === i;
          const isPassed = activeIndex !== null && i < activeIndex;
          return (
            <li
              key={step.label}
              className="rdx-pipe-step"
              data-passed={isPassed ? "" : undefined}
              style={{ "--i": i } as React.CSSProperties}
            >
              <button
                type="button"
                className="rdx-pipe-btn"
                aria-expanded={isSelected}
                aria-controls={isSelected ? panelId : undefined}
                onClick={() => selectStep(i)}
              >
                <span className="rdx-pipe-rail" aria-hidden="true">
                  <span className="rdx-pipe-node" />
                </span>
                <span className="rdx-pipe-name">{step.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {activeStep && (
        <div id={panelId} className="rdx-pipe-drawer" role="region" aria-label={`${activeStep.label} の詳細`}>
          <div className="rdx-pipe-drawer-head">
            <span className="rdx-pipe-drawer-label">
              {activeStep.label}
            </span>
            <code className="rdx-pipe-drawer-spec rdx-mono">{activeStep.spec}</code>
          </div>
          <p className="rdx-pipe-drawer-summary">{activeStep.summary}</p>
          {activeStep.isHealthcheck && (
            <div className="rdx-pipe-probe">
              <button
                type="button"
                className="rdx-pipe-probe-btn"
                onClick={() => void runHealthProbe()}
                disabled={probe.state === "loading"}
              >
                {probe.state === "loading" ? "計測中..." : "/healthz を再計測"}
              </button>
              <span className="rdx-pipe-probe-result rdx-mono" aria-live="polite">
                {probe.state === "ok" && `HTTP ${probe.status} · ${probe.body} · ${probe.ms}ms`}
                {probe.state === "error" && probe.message}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** 自宅基盤の層ごとの構成（1px 罫線とテキストのみの静かな定義リスト） */
export function Layers({ wide = false }: { wide?: boolean }) {
  return (
    <dl className={wide ? "rdx-layers rdx-layers--wide" : "rdx-layers"}>
      {homelabLayers.map((layer) => (
        <div key={layer.layer} className="rdx-layer">
          <dt>{layer.layer}</dt>
          <dd>
            {layer.items.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** 技術と、それを使った作品・事例の対応 */
export function StackRows() {
  return (
    <ul className="rdx-stack">
      {capabilities.map((capability) => (
        <li key={capability.area} className="rdx-stack-row">
          <span className="rdx-stack-area">{capability.area}</span>
          <span className="rdx-stack-tools">
            {capability.tools.map((tool) => (
              <span key={tool}>{tool}</span>
            ))}
          </span>
          <span className="rdx-stack-ev">
            {capability.evidence.map((evidence) => {
              const [path, hash] = evidence.href.split("#");
              return (
                <Link key={evidence.href} to={path} hash={hash}>
                  {evidence.label}
                </Link>
              );
            })}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * 研究を「課題・手法・結果」で見せる並び（/research 用）。
 * 所属や学会名はここには出さない。
 */
export function ResearchPapers({
  topics,
  heading: Heading = "h3",
}: {
  topics: ResearchTopic[];
  heading?: "h2" | "h3";
}) {
  return (
    <ul className="rdx-research">
      {topics.map((topic) => (
        <li
          key={topic.slug}
          id={topic.slug}
          className="rdx-paper"
        >
          <div className="rdx-paper-head">
            {topic.metric && (
              <>
                <p className="rdx-metric">
                  {topic.metric.value}
                </p>
                <p className="rdx-metric-label">{topic.metric.label}</p>
              </>
            )}
            {topic.status !== "completed" && (
              <p className="rdx-paper-status">
                <span className="rdx-pill" data-status={topic.status === "paused" ? "paused" : "demo"}>
                  {topic.status === "paused" ? "保留" : "進行中"}
                </span>
              </p>
            )}
            <Heading>{topic.title}</Heading>
            <p className="rdx-paper-context">{topic.context}</p>
          </div>
          <div className="rdx-paper-body">
            <dl className="rdx-pmr">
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
              <div>
                <dt>技術</dt>
                <dd>{topic.tags.join("、")}</dd>
              </div>
            </dl>
            {topic.caseSlug && (
              <div className="rdx-paper-links">
                <Link to="/cases/$slug" params={{ slug: topic.caseSlug }} className="rdx-more">
                  進め方を読む
                  <span className="sr-only">：{topic.title}</span>
                </Link>
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
