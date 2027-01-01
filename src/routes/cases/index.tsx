import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CaseRows, SectionHead } from "@/components/rdx";
import { AXES, caseItems, getCasesByAxis, type Axis } from "@/lib/cases";
import { pageHead } from "@/lib/metadata";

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

/** 事例の一覧。3 つの軸ごとに並べ、軸とタグで絞り込める */
function CasesPage() {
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
    <main id="main-content" className="rdx">
      <div className="rdx-wrap rdx-page-hero">
        <SectionHead as="h1" title="事例一覧" />
        <div className="rdx-filters" role="region" aria-label="事例の絞り込み">
          <div className="rdx-filter-group" role="group" aria-label="軸で絞り込む">
            <button
              type="button"
              className="rdx-filter-btn"
              aria-pressed={selectedAxis === "all"}
              onClick={() => setSelectedAxis("all")}
            >
              すべて {caseItems.length}
            </button>
            {ORDER.map((axis) => (
              <button
                key={axis}
                type="button"
                className="rdx-filter-btn"
                aria-pressed={selectedAxis === axis}
                onClick={() => setSelectedAxis((prev) => (prev === axis ? "all" : axis))}
              >
                {AXES[axis].filterLabel} {getCasesByAxis(axis).length}
              </button>
            ))}
          </div>
          <label className="rdx-filter-tag">
            タグ
            <select
              value={selectedTag ?? ""}
              onChange={(event) => setSelectedTag(event.target.value || null)}
            >
              <option value="">指定しない</option>
              {popularTags.map(({ tag, count }) => (
                <option key={tag} value={tag}>
                  {tag}（{count}）
                </option>
              ))}
            </select>
          </label>
          <p className="sr-only" aria-live="polite">
            {isFiltered && `${filteredItems.length} 件を表示`}
          </p>
        </div>
      </div>

      {isFiltered ? (
        <section className="rdx-wrap rdx-section rdx-case-group" aria-labelledby="filtered-cases">
          <SectionHead
            id="filtered-cases"
            title={
              selectedAxis === "all"
                ? `${selectedTag} の事例`
                : selectedTag
                  ? `${AXES[selectedAxis].casesTitle}（${selectedTag}）`
                  : AXES[selectedAxis].casesTitle
            }
          />
          {filteredItems.length > 0 ? (
            <CaseRows items={filteredItems} />
          ) : (
            <div>
              <p>この組み合わせの事例はまだありません。</p>
              <button type="button" className="rdx-more rdx-filter-reset" onClick={resetFilters}>
                絞り込みを解除
              </button>
            </div>
          )}
        </section>
      ) : (
        ORDER.map((axis) => {
          const items = getCasesByAxis(axis);
          return (
            <section key={axis} className="rdx-wrap rdx-section rdx-case-group" aria-labelledby={`cases-${axis}`}>
              <SectionHead id={`cases-${axis}`} title={AXES[axis].casesTitle} />
              <CaseRows items={items} />
            </section>
          );
        })
      )}
    </main>
  );
}
