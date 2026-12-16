import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { CaseRows, SectionHead } from "@/components/rdx";
import { AXES, caseItems, getCasesByAxis, type Axis } from "@/lib/cases";
import { pageHead } from "@/lib/metadata";
import { useReveal } from "@/lib/use-reveal";
import { pad2 } from "@/lib/format";

export const Route = createFileRoute("/cases/")({
  head: () =>
    pageHead({
      title: "Case Studies",
      description: "開発・インフラ運用・研究の各プロジェクトにおける課題と実装・検証の記録。",
      path: "/cases",
    }),
  component: CasesPage,
});

const ORDER: Axis[] = ["build", "operate", "research"];

/** 複数記事で横断的に使われている主要タグを件数順で抽出する */
const popularTags = (() => {
  const counts = new Map<string, number>();
  for (const item of caseItems) {
    for (const tag of item.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag, count]) => ({ tag, count }));
})();

/** 事例の一覧。3 つの軸ごとの目次と、軸・タグによる絞り込みを提供する */
function CasesPage() {
  const ref = useReveal<HTMLElement>();
  const [selectedAxis, setSelectedAxis] = useState<Axis | "all">("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const isFiltered = selectedAxis !== "all" || selectedTag !== null;

  const filteredItems = useMemo(() => {
    return caseItems
      .filter((item) => (selectedAxis === "all" ? true : item.axis === selectedAxis))
      .filter((item) => (selectedTag === null ? true : item.tags.includes(selectedTag)))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }, [selectedAxis, selectedTag]);

  const resetFilters = () => {
    setSelectedAxis("all");
    setSelectedTag(null);
  };

  return (
    <main id="main-content" className="rdx" ref={ref}>
      <div className="rdx-wrap rdx-page-hero">
        <SectionHead
          as="h1"
          label="Cases"
          title="事例一覧"
          description="開発・インフラ運用・研究の各プロジェクトにおける課題と実装・検証の記録です。"
        />
        <nav aria-label="軸ごとの目次">
          <ol className="rdx-index" data-rv="stagger">
            {ORDER.map((axis, i) => (
              <li key={axis}>
                <a
                  href={`#cases-${axis}`}
                  className="rdx-index-row"
                  onClick={() => {
                    if (isFiltered) resetFilters();
                  }}
                >
                  <span className="rdx-index-no rdx-mono">{pad2(i + 1)}</span>
                  <span className="rdx-index-name">{AXES[axis].casesTitle}</span>
                  <span className="rdx-index-desc">{AXES[axis].description}</span>
                  <span className="rdx-index-meta rdx-mono">
                    <span>{getCasesByAxis(axis).length} 件</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="rdx-filters" role="region" aria-label="事例の絞り込み">
          <div className="rdx-filter-group" role="group" aria-label="軸で絞り込む">
            <button
              type="button"
              className="rdx-filter-btn rdx-mono"
              aria-pressed={selectedAxis === "all"}
              onClick={() => setSelectedAxis("all")}
            >
              すべて ({caseItems.length})
            </button>
            {ORDER.map((axis) => (
              <button
                key={axis}
                type="button"
                className="rdx-filter-btn rdx-mono"
                aria-pressed={selectedAxis === axis}
                onClick={() => setSelectedAxis((prev) => (prev === axis ? "all" : axis))}
              >
                {AXES[axis].label} ({getCasesByAxis(axis).length})
              </button>
            ))}
          </div>
          <div className="rdx-filter-group" role="group" aria-label="タグで絞り込む">
            {popularTags.map(({ tag, count }) => (
              <button
                key={tag}
                type="button"
                className="rdx-filter-btn rdx-filter-btn--tag rdx-mono"
                aria-pressed={selectedTag === tag}
                onClick={() => setSelectedTag((prev) => (prev === tag ? null : tag))}
              >
                {tag} ({count})
              </button>
            ))}
          </div>
          <div className="rdx-filter-bar">
            <p className="rdx-filter-status rdx-mono" aria-live="polite">
              {isFiltered
                ? `${filteredItems.length} 件を表示（全 ${caseItems.length} 件中）`
                : `全 ${caseItems.length} 件を 3 つの軸ごとに掲載`}
            </p>
            {isFiltered && (
              <button type="button" className="rdx-filter-reset rdx-mono" onClick={resetFilters}>
                絞り込みを解除
              </button>
            )}
          </div>
        </div>
      </div>

      {isFiltered ? (
        <section className="rdx-wrap rdx-section" aria-labelledby="filtered-cases">
          <SectionHead
            id="filtered-cases"
            label="Filtered"
            title={
              selectedAxis === "all"
                ? `タグ: ${selectedTag}`
                : selectedTag
                  ? `${AXES[selectedAxis].casesTitle} / ${selectedTag}`
                  : AXES[selectedAxis].casesTitle
            }
          />
          {filteredItems.length > 0 ? (
            <CaseRows items={filteredItems} />
          ) : (
            <p className="rdx-filter-empty">該当する事例がありません。条件を変えてお試しください。</p>
          )}
        </section>
      ) : (
        ORDER.map((axis) => {
          const items = getCasesByAxis(axis);
          return (
            <section key={axis} className="rdx-wrap rdx-section" aria-labelledby={`cases-${axis}`}>
              <SectionHead id={`cases-${axis}`} label={AXES[axis].label} title={AXES[axis].casesTitle} />
              <CaseRows items={items} />
              <div className="rdx-foot" data-rv>
                <span>
                  全 {caseItems.length} 件のうち {items.length} 件
                </span>
                <Link to={AXES[axis].href} className="rdx-more">
                  {AXES[axis].section}
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            </section>
          );
        })
      )}
    </main>
  );
}
