import { createFileRoute, Link } from "@tanstack/react-router";
import { HomelabRack } from "@/components/HomelabRack";
import { CaseRows, Pipeline, SectionHead, StackRows } from "@/components/rdx";
import { getCasesByAxis } from "@/lib/cases";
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
 * インフラと運用。題のすぐ下に自宅サーバーの構成図を大きく出す。
 * 配信経路の図は `#pipeline` で、構成図や技術一覧から飛んでくる。
 */
function EngineeringPage() {
  const operateCases = getCasesByAxis("operate");

  return (
    <main id="main-content" className="rdx">
      <div className="rdx-wrap rdx-page-hero">
        <SectionHead as="h1" title="インフラと運用" />
        <HomelabRack />
        <div className="rdx-note">
          <p>
            自宅の Proxmox で 10 以上のサービスを動かしています。写真の顔検出や画像検索だけは、GPU
            のある別のマシンへ送って処理します。
          </p>
          <Link to="/cases/$slug" params={{ slug: "immich-distributed" }} className="rdx-more">
            GPU へ分けた理由と構成を読む
          </Link>
        </div>
      </div>

      <section className="rdx-wrap rdx-section" aria-labelledby="pipeline-heading">
        <Pipeline />
        <div className="rdx-note">
          <p>
            このサイト、Smoke it.、KariGallery は、push するとビルドが走り、自宅のサーバーまで自動で届きます。
          </p>
          <Link to="/cases/$slug" params={{ slug: "deploy-automation" }} className="rdx-more">
            自動デプロイの組み方を読む
          </Link>
        </div>
      </section>

      <section className="rdx-wrap rdx-section" aria-labelledby="capabilities-heading">
        <SectionHead id="capabilities-heading" title="使っている技術" />
        <StackRows />
      </section>

      <section className="rdx-wrap rdx-section" aria-labelledby="operate-cases">
        <SectionHead id="operate-cases" title="運用の事例" />
        <CaseRows items={operateCases} brief />
        <div className="rdx-foot">
          <Link to="/cases" className="rdx-more">
            すべての事例
          </Link>
        </div>
      </section>
    </main>
  );
}
