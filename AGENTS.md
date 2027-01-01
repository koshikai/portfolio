# Agent Guidelines

このファイルは、このリポジトリで作業する AI エージェント向けのガイドラインです。

## 技術スタック

- **フレームワーク**: TanStack Start (Vite + SSR + TanStack Router)
- **言語**: TypeScript
- **ランタイム**: Bun >= 1.0.0（ローカル開発）
- **Node.js**: 22（Docker ビルド・本番実行時）
- **スタイリング**: Tailwind CSS v4
- **テスト**: Vitest + @testing-library/react + happy-dom
- **Lint**: ESLint (@eslint/js + typescript-eslint)
- **MDX**: @mdx-js/rollup（コンテンツ管理用）

## 重要なファイル・ディレクトリ

| パス | 用途 |
|------|------|
| `src/routes/` | TanStack Router ページ（`/works` `/engineering` `/research` `/about` など） |
| `src/components/` | React コンポーネント |
| `src/lib/` | 表示データ（`profile` / `works` / `engineering` / `research` / `cases`）。内容はここを編集する |
| `src/content/cases/` | MDX ケーススタディコンテンツ |
| `server.mjs` | 本番用 SSR 配信サーバー（Node.js / Bun 両対応） |
| `scripts/` | 運用スクリプト |
| `docker-compose.prod.yaml` | 本番 Docker Compose 構成 |
| `Dockerfile` | アプリ用 Docker イメージ |

## ビルド・テスト・検証

必ず以下のコマンドで検証してください：

```bash
# Lint
bun run lint

# テスト
bun run test -- --run

# ビルド（DB 接続不要）
bun run build
```

## コーディング規約

- TypeScript の `strict` モード有効
- React 19 + React Compiler 有効
- ルートファイルは `src/routes/` 配下に配置（TanStack Router ファイルベースルーティング）
- テストファイルは対象ファイルと同じディレクトリに配置（`*.test.ts` / `*.test.tsx`）
- MDX コンポーネントは `mdx-components.tsx` で拡張

## 環境変数

主要な変数は以下です。詳細は `README.md` を参照してください。

```bash
SITE_URL=https://koshikai.dev  # canonical / metadata 用 URL
```

## 開発フロー

1. `bun run dev` でローカル開発
2. `bun run lint` / `bun run test` で検証
3. `bun run build` でビルド確認
4. `main` ブランチへの push で GitHub Actions 経由で自動デプロイ（Proxmox self-hosted runner）

**`main` への push は公開である。** `.github/workflows/deploy.yml` の `paths-ignore` は
`docs/**` と `**.md` だけなので、`src/` 配下を触った push はビルドとデプロイまで自動で進む。
「置いただけ」では止まらない。

## 公開してはいけないもの

このリポジトリは **Public** で、履歴も含めて誰でも読める。次のものはコミットしない。

- インターン・受託・社外の案件に由来するコード、資料、データ、リポジトリ名、URL。
  過去に置いた社外案件の共有ページは機密保持のため削除し、2026-09 に Git 履歴からも消した
- 自宅ネットワークの IP アドレスや機種名（構成図は IP を伏せた版を使う）
- 作品として公開していない private リポジトリの内部実装やデータ

## コンテンツの掲載ルール

- 作品の開始時期・稼働状況・担当範囲は、リポジトリやデプロイ設定で確認できる事実だけを書く
- 実際に使っていない技術は載せない。技術を載せるときは使用例（作品・事例）へのリンクを添える
- トップの Hero 周辺に所属・学会名・受賞・講座名は出さない（About / Research に置く）

## スキル

- `.agents/skills/modern-web-guidance/` は **HTML/CSS/クライアント側JSの実装・改善** に適用する。
  過剰なJSライブラリや古いワークアラウンド（自前のモーダル/ポップアップ実装やCSSハックなど）を避け、Baseline（主要ブラウザ標準）準拠のネイティブAPI（`<dialog>`, Popover API, CSS `light-dark()`, View Transitions, `@starting-style` など）やアクセシビリティ（a11y）、Core Web Vitals に準拠した実装を優先する
- `.agents/skills/impeccable/` は **見た目の変更・レビューすべて** に使う（AI が作りがちな定型を避けるためのスキル）。
  編集前に `reference/craft-floor.md` を読み、仕上げに開発サーバーの URL へ検出器をかける:
  `.agents/skills/impeccable/scripts/impeccable.cmd detect http://localhost:3000/`（macOS / Linux は拡張子なし）。
  見た目の正本は `DESIGN.md`。ほかのスキルの値と食い違うときは `DESIGN.md`、impeccable の順に優先する
- `.agents/skills/landing-page-design/` は **トップページ（`/`）と、新規に作る LP だけ** に使う。
  `/works` `/engineering` `/research` `/about` `/cases` など下層ページの修正・レビューには適用しない。
  日本語本文の行間（1.8）や、日本語見出しの構成などがスキルのルールと食い違うため
- スキルの値は「一部だけ採用」している。フォントは Geist / Geist Mono + Gen Interface JP（和文の代替。約物詰めは `palt` ではなく `halt`）、
  アイコンは lucide、ダークの背景色はスキルの 6 色に限らない。
  推薦文・顧客名など実在しないものをスキルの「content realism」に従って作ることはしない
- `.agents/skills/yomiyasu/` は **AIが生成した日本語文章の推敲** に適用する。
  意味や条件を変えずに、不自然な比喩、曖昧な主述関係、不要な装飾や過剰なコピー調を整える。ユーザーから指定されたとき、または日本語文章の推敲を明確に求められたときに使う

## ドキュメント

- `README.md`: プロジェクト概要・クイックスタート
- `docs/deployment.md`: デプロイ構成の詳細
- `docs/architecture.md`: アーキテクチャ概要
- `DESIGN.md`: 配色・文字・部品の決まり
