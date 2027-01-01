import { createFileRoute, Link } from "@tanstack/react-router";
import { CaseRows, Layers, Pipeline, SectionHead, StackRows } from "@/components/rdx";
import { getCasesByAxis } from "@/lib/cases";
import { operationFacts } from "@/lib/engineering";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/engineering")({
  head: () =>
    pageHead({
      title: "Engineering",
      description:
        "自宅の Proxmox を基盤に、開発プロダクトの自動デプロイ・構成管理・バックアップを運用しています。",
      path: "/engineering",
    }),
  component: EngineeringPage,
});

/**
 * インフラと運用。トップと同じ部品（`.rdx`）で組む。
 * 配信経路の図は `#pipeline` で、技術一覧の「このサイト」から飛んでくる。
 */
function EngineeringPage() {
  const operateCases = getCasesByAxis("operate");

  const sections = [
    {
      href: "#overview-heading",
      title: "運用の概要",
    },
    {
      href: "#architecture-heading",
      title: "デプロイ構成と自宅サーバー",
    },
    {
      href: "#capabilities-heading",
      title: "使用技術と適用先",
    },
    {
      href: "#operate-cases",
      title: "運用の事例",
    },
  ];

  return (
    <main id="main-content" className="rdx">
      <div className="rdx-wrap rdx-page-hero">
        <SectionHead as="h1" title="インフラと運用" />
        <nav aria-label="インフラと運用の目次">
          <ol className="rdx-index">
            {sections.map((section) => (
              <li key={section.href}>
                <a href={section.href} className="rdx-index-row">
                  <span className="rdx-index-name">{section.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <section className="rdx-wrap rdx-section" aria-labelledby="overview-heading">
        <SectionHead id="overview-heading" title="運用の概要" />
        <ul className="rdx-ops-facts rdx-ops-facts--wide">
          {operationFacts.map((fact) => (
            <li key={fact.title}>
              <h3>{fact.title}</h3>
              <p>{fact.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rdx-wrap rdx-section" aria-labelledby="architecture-heading">
        <SectionHead id="architecture-heading" title="デプロイ構成と自宅サーバー" />
        <Pipeline anchor />
        <div className="rdx-layers-block">
          <h3 className="rdx-sub">層ごとの構成</h3>
          <Layers wide />
        </div>
        <div className="rdx-foot">
          <span className="rdx-foot-links">
            <Link to="/cases/$slug" params={{ slug: "immich-distributed" }} className="rdx-more">
              分散インフラ基盤の構成
            </Link>
            <Link to="/cases/$slug" params={{ slug: "deploy-automation" }} className="rdx-more">
              自動デプロイの組み方
            </Link>
          </span>
        </div>
      </section>

      <section className="rdx-wrap rdx-section" aria-labelledby="capabilities-heading">
        <SectionHead id="capabilities-heading" title="使用技術と適用先" />
        <StackRows />
      </section>

      <section className="rdx-wrap rdx-section" aria-labelledby="operate-cases">
        <SectionHead id="operate-cases" title="運用の事例" />
        <CaseRows items={operateCases} />
        <div className="rdx-foot">
          <Link to="/cases" className="rdx-more">
            すべての事例
          </Link>
        </div>
      </section>
    </main>
  );
}
