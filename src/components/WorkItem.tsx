import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SunPathDiagram } from "@/components/SunPathDiagram";
import { STATUS_LABELS, type Work } from "@/lib/works";

type ImageSet = Pick<NonNullable<Work["image"]>, "desktop" | "mobile">;

/**
 * 広い画面では横長、狭い画面では縦長の画像を出す。
 * ライト用・ダーク用を両方置き、表示しない方は CSS で display: none にする（lazy なので読み込まれない）。
 * サイトのダークはトグルで選ぶ方式で OS 設定に従わないため、prefers-color-scheme の source は使わない。
 */
function WorkPicture({
  set,
  alt,
  className,
  priority = false,
}: {
  set: ImageSet;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <picture className={className}>
      <source
        media="(min-width: 40rem)"
        srcSet={set.desktop.src}
        width={set.desktop.width}
        height={set.desktop.height}
      />
      <img
        src={set.mobile.src}
        width={set.mobile.width}
        height={set.mobile.height}
        alt={alt}
        loading={priority ? undefined : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}

/** 作品の画面。サイトのテーマに合う方だけが出る。`.rdx-work-media` の中に置く */
export function WorkImage({ work, priority = false }: { work: Work; priority?: boolean }) {
  if (!work.image) return null;
  return (
    <>
      <WorkPicture
        set={work.image}
        alt={work.image.alt}
        className={work.image.dark ? "rdx-theme-light" : undefined}
        priority={priority}
      />
      {work.image.dark && (
        <WorkPicture set={work.image.dark} alt={work.image.alt} className="rdx-theme-dark" />
      )}
    </>
  );
}

/**
 * 作品 1 件。トップと /works の両方で使う（見た目は `styles/rdx.css` の `.rdx-work`）。
 *
 * - brief: トップ用。担当や運用の表を省き、何を何で作ったかだけを見せる
 * - heading: 置く場所の見出し階層に合わせる
 * - lead: /works の先頭用。広い画面で画像を全幅にする
 * - flip: 広い画面で画像と説明の左右を入れ替える
 *
 * 画像は、狭い画面では縦長の実機画面に差し替える。
 * 画像の無い非公開の作品（ひだまりマップ）は、仕組みの模式図を同じ枠に出す。
 */
export function WorkItem({
  work,
  brief = false,
  heading: Heading = "h3",
  lead = false,
  flip = false,
  anchor = false,
  priority = false,
}: {
  work: Work;
  brief?: boolean;
  heading?: "h2" | "h3";
  lead?: boolean;
  flip?: boolean;
  /** true なら slug を id にして、ページ内リンクの行き先にする */
  anchor?: boolean;
  /** LCP 候補になる先頭作品だけ高優先度で読み込む */
  priority?: boolean;
}) {
  const external = work.links.live ?? work.links.download;
  const image = work.image && <WorkImage work={work} priority={priority} />;
  const className = [
    "rdx-work",
    brief && "rdx-work--brief",
    lead && "rdx-work--lead",
    flip && "rdx-work--flip",
  ]
    .filter(Boolean)
    .join(" ");
  const note =
    work.statusNote ??
    (work.status === "private" ? "公開できる範囲の技術概要のみ掲載" : undefined);

  return (
    <article id={anchor ? work.slug : undefined} className={className}>
      {image &&
        (external ? (
          <a
            className="rdx-work-media"
            href={external}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${work.name} を開く（新しいタブ）`}
          >
            {image}
          </a>
        ) : (
          <div className="rdx-work-media">{image}</div>
        ))}
      {!image && work.architecture && <SunPathDiagram steps={work.architecture} />}

      <div className="rdx-work-body">
        <Heading className="rdx-work-name">{work.name}</Heading>
        <p className="rdx-work-tagline">{work.tagline}</p>
        {brief ? (
          <p className="rdx-work-stack">{work.stack.join("、")}</p>
        ) : (
          <>
            <p className="rdx-work-summary">{work.summary}</p>
            <dl className="rdx-facts">
              <div>
                <dt>開始</dt>
                <dd>{work.since}</dd>
              </div>
              <div>
                <dt>状態</dt>
                <dd>
                  {STATUS_LABELS[work.status]}
                  {note && `（${note}）`}
                </dd>
              </div>
              <div>
                <dt>担当</dt>
                <dd>{work.scope}</dd>
              </div>
              {work.operation && (
                <div>
                  <dt>運用</dt>
                  <dd>{work.operation}</dd>
                </div>
              )}
              <div>
                <dt>技術</dt>
                <dd>{work.stack.join("、")}</dd>
              </div>
            </dl>
          </>
        )}

        <div className="rdx-work-links">
          {work.links.caseSlug && (
            <Link to="/cases/$slug" params={{ slug: work.links.caseSlug }} className="rdx-more">
              設計と判断を読む
              <span className="sr-only">：{work.name}</span>
            </Link>
          )}
          {work.links.live && (
            <a href={work.links.live} target="_blank" rel="noopener noreferrer" className="rdx-more">
              {work.status === "demo" ? "デモを見る" : "サイトを開く"}
              <span className="sr-only">：{work.name}（新しいタブで開く）</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          )}
          {work.links.download && (
            <a
              href={work.links.download}
              target="_blank"
              rel="noopener noreferrer"
              className="rdx-more"
            >
              ダウンロード
              <span className="sr-only">：{work.name}（新しいタブで開く）</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          )}
          {work.links.repo && (
            <a href={work.links.repo} target="_blank" rel="noopener noreferrer" className="rdx-more">
              ソースコード
              <span className="sr-only">：{work.name}（新しいタブで開く）</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
