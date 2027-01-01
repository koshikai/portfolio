import { createFileRoute, Link } from "@tanstack/react-router";
import { CaseRows, SectionHead } from "@/components/rdx";
import { WorkItem } from "@/components/WorkItem";
import { getCasesByAxis } from "@/lib/cases";
import { pageHead } from "@/lib/metadata";
import { works } from "@/lib/works";

export const Route = createFileRoute("/works")({
  head: () =>
    pageHead({
      title: "Works",
      description:
        "koshikai が企画から実装・公開まで単独で手がけた Web アプリ・AI プロダクト・ゲーム。",
      path: "/works",
    }),
  component: WorksPage,
});

/**
 * 作品の一覧。トップと同じ部品（`.rdx`）で組む。
 * 目次は挟まず、題のすぐ下から 1 件ずつ見せる。
 * 各作品の id は slug のままにして、他ページからの `/works#slug` を受ける。
 */
function WorksPage() {
  const buildCases = getCasesByAxis("build");

  return (
    <main id="main-content" className="rdx">
      <div className="rdx-wrap rdx-page-hero">
        <SectionHead as="h1" title="開発プロダクト" />
      </div>

      <section className="rdx-wrap rdx-section rdx-section--first" aria-label="作品">
        <div className="rdx-works">
          {works.map((work, i) => (
            <WorkItem
              key={work.slug}
              work={work}
              heading="h2"
              lead={i === 0}
              flip={i > 0 && i % 2 === 0}
              anchor
              priority={i === 0}
            />
          ))}
        </div>
      </section>

      <section className="rdx-wrap rdx-section" aria-labelledby="build-cases">
        <SectionHead id="build-cases" title="開発の事例" />
        <CaseRows items={buildCases} brief />
        <div className="rdx-foot">
          <Link to="/cases" className="rdx-more">
            すべての事例
          </Link>
        </div>
      </section>
    </main>
  );
}
