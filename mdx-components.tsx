import type { MDXComponents } from "mdx/types";
import type React from "react";

/**
 * 事例詳細（/cases/$slug）の MDX 要素。
 * 見た目は `styles/rdx.css` の `.rdx-prose` で全ページ共通のトークンに揃える。
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    img: ({
      alt = "",
      loading = "lazy",
      decoding = "async",
      ...props
    }: React.ImgHTMLAttributes<HTMLImageElement>) => (
      <img alt={alt} loading={loading} decoding={decoding} {...props} />
    ),
    table: (props) => (
      <div tabIndex={0} role="region" aria-label="表" className="rdx-prose-table">
        <table {...props} />
      </div>
    ),
    ...components,
  };
}
