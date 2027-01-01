import { useEffect, useRef, useState } from "react";
import type { MDXComponents } from "mdx/types";
import type React from "react";
import { Check, Copy } from "lucide-react";

/** コードブロックにコピーボタンを添えるラッパー */
function CodeBlock(props: React.HTMLAttributes<HTMLPreElement>) {
  const preRef = useRef<HTMLPreElement>(null);
  const timerRef = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const text = preRef.current?.textContent ?? "";
    if (!text) return;
    try {
      await navigator.clipboard?.writeText(text);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API が使えない環境では何もしない
    }
  };

  return (
    <div className="rdx-code-block">
      <button
        type="button"
        className="rdx-code-copy"
        onClick={() => void handleCopy()}
        aria-label={copied ? "コードをコピーしました" : "コードをコピー"}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        <span aria-hidden="true">{copied ? "コピー済み" : "コピー"}</span>
      </button>
      <span className="rdx-sr" aria-live="polite">
        {copied ? "コードをクリップボードにコピーしました" : ""}
      </span>
      <pre ref={preRef} {...props} />
    </div>
  );
}

/** 記事に直接書いた SVG の図。狭い画面では文字が潰れないよう、縮めずに横へ送る */
function Diagram({ children }: { children: React.ReactNode }) {
  return (
    <div tabIndex={0} role="region" aria-label="図" className="rdx-diagram">
      {children}
    </div>
  );
}

/**
 * 事例詳細（/cases/$slug）の MDX 要素。
 * 見た目は `styles/rdx.css` の `.rdx-prose` で全ページ共通のトークンに揃える。
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    Diagram,
    pre: (props) => <CodeBlock {...props} />,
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
    th: ({ scope = "col", ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) => (
      <th scope={scope} {...props} />
    ),
    ...components,
  };
}
