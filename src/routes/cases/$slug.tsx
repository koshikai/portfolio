import { useEffect, useRef, useState, type ComponentType } from "react";
import type { MDXComponents } from "mdx/types";
import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { CaseRows, SectionHead } from "@/components/rdx";
import { AXES, getCaseBySlug, getCasesByAxis } from "@/lib/cases";
import { pageHead } from "@/lib/metadata";
import { useReveal } from "@/lib/use-reveal";
import { useMDXComponents } from "../../../mdx-components";

const mdxModules = import.meta.glob<{
  default: ComponentType<{ components?: MDXComponents }>;
}>("../../content/cases/*.mdx", { eager: true });

const mdxComponents = useMDXComponents({});

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export const Route = createFileRoute("/cases/$slug")({
  loader: ({ params }) => {
    const item = getCaseBySlug(params.slug);
    if (!item) {
      throw notFound();
    }
    return { item };
  },
  head: ({ loaderData }) => {
    if (!loaderData?.item) return {};
    const { item } = loaderData;
    return pageHead({
      title: item.title,
      description: item.summary,
      path: `/cases/${item.slug}`,
      type: "article",
    });
  },
  component: CaseDetailPage,
});

function CaseDetailPage() {
  const { slug } = Route.useParams();
  const { item } = Route.useLoaderData();
  const ref = useReveal<HTMLElement>();
  const articleRef = useRef<HTMLElement>(null);
  const [toc, setToc] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const Content = mdxModules[`../../content/cases/${slug}.mdx`]?.default;

  const axis = AXES[item.axis];
  const brief = [
    { label: "課題", body: item.challenge },
    { label: "対応", body: item.action },
    { label: "結果", body: item.result },
    { label: "学び", body: item.learning },
  ].filter((d) => d.body);

  // 同じ軸の関連事例（現在の記事を除き、新しい順に最大 3 件）
  const related = getCasesByAxis(item.axis)
    .filter((entry) => entry.slug !== item.slug)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);

  // 本文内の h2 / h3 から記事内目次（TOC）を自動生成し、現在位置を追従する
  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;

    const headings = Array.from(article.querySelectorAll<HTMLHeadingElement>("h2, h3"));
    const items: TocItem[] = headings.map((heading, index) => {
      if (!heading.id) {
        heading.id = `section-${index + 1}`;
      }
      return {
        id: heading.id,
        text: heading.textContent?.trim() ?? "",
        level: heading.tagName === "H3" ? 3 : 2,
      };
    });
    setToc(items.filter((entry) => entry.text.length > 0));
    setActiveId(items[0]?.id ?? "");

    if (items.length < 2 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-88px 0px -65% 0px", threshold: 0 },
    );

    for (const heading of headings) {
      observer.observe(heading);
    }
    return () => observer.disconnect();
  }, [slug]);

  return (
    <main id="main-content" className="rdx" ref={ref}>
      <div className="rdx-wrap rdx-page-hero">
        <div className="rdx-crumb">
          <Link to={axis.href} className="rdx-back">
            <ArrowLeft aria-hidden="true" />
            {axis.section}
          </Link>
        </div>
        <SectionHead
          as="h1"
          small
          label={`${axis.label} · ${item.publishedAt}`}
          title={item.title}
          description={item.summary}
        />
        <ul className="rdx-chips rdx-mono rdx-article-tags" data-rv>
          {item.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>

      <div className="case-layout">
        {(brief.length > 0 || toc.length >= 2) && (
          <aside className="case-brief" aria-label="この事例の要約と目次">
            {brief.length > 0 && (
              <dl className="rdx-pmr">
                {brief.map((d) => (
                  <div key={d.label}>
                    <dt className="rdx-mono">{d.label}</dt>
                    <dd>{d.body}</dd>
                  </div>
                ))}
              </dl>
            )}
            {toc.length >= 2 && (
              <nav className="case-toc" aria-label="記事の目次">
                <p className="case-toc-title rdx-mono">目次</p>
                <ol>
                  {toc.map((entry) => (
                    <li key={entry.id} data-level={entry.level}>
                      <a
                        href={`#${entry.id}`}
                        aria-current={activeId === entry.id ? "location" : undefined}
                      >
                        {entry.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </aside>
        )}
        <article ref={articleRef} className="case-article-content rdx-prose">
          {Content ? <Content components={mdxComponents} /> : null}
        </article>
      </div>

      {related.length > 0 && (
        <section className="rdx-wrap rdx-section" aria-labelledby="related-cases">
          <SectionHead
            id="related-cases"
            label="Related"
            title={`ほかの${axis.casesTitle}`}
          />
          <CaseRows items={related} />
          <div className="rdx-foot" data-rv>
            <span>{axis.casesTitle}</span>
            <span className="rdx-foot-links">
              <Link to={axis.href} className="rdx-more">
                {axis.section}
                <ArrowUpRight aria-hidden="true" />
              </Link>
              <Link to="/cases" className="rdx-more">
                すべての事例
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </span>
          </div>
        </section>
      )}

      {related.length === 0 && (
        <div className="rdx-wrap">
          <div className="rdx-foot" data-rv>
            <span>{axis.casesTitle}</span>
            <span className="rdx-foot-links">
              <Link to={axis.href} className="rdx-more">
                {axis.section}
                <ArrowUpRight aria-hidden="true" />
              </Link>
              <Link to="/cases" className="rdx-more">
                すべての事例
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </span>
          </div>
        </div>
      )}
    </main>
  );
}
