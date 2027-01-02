export type Axis = "build" | "operate" | "research";

export interface CaseItem {
  slug: string;
  /** どの軸の事例か。Works / Engineering / Research の各ページがこれで絞り込む */
  axis: Axis;
  title: string;
  summary: string;
  tags: string[];
  publishedAt: string;
}

export const caseItems: CaseItem[] = [
  {
    slug: "immich-distributed",
    axis: "operate",
    title: "Immich の写真スキャンを数日から数時間に短縮",
    summary:
      "約 1.8 万枚の写真を管理するサーバーはそのままに、顔検出や画像検索に使う計算だけを自宅 PC の GPU に移しました。",
    tags: ["Immich", "Proxmox", "LXC", "CUDA", "GPU Offloading"],
    publishedAt: "2026-04-21",
  },
  {
    slug: "smoke-it",
    axis: "build",
    title: "Smoke it.｜3D の箱から 1 本ずつ取り出す喫煙記録アプリ",
    summary:
      "箱から 1 本取り出すと残りが減り、灰皿には吸い殻が増えます。圏外でも記録でき、あとから本数や支出を写真と一緒に振り返れます。",
    tags: ["TanStack Start", "Three.js", "PWA", "PostgreSQL", "MCP"],
    publishedAt: "2026-11-22",
  },
  {
    slug: "karigallery",
    axis: "build",
    title: "KariGallery で決済を実装して販売を見送った理由",
    summary:
      "Stripe Checkout のテスト決済まで進めましたが、個人情報の管理や税務の負担を考え、販売は見送りました。公開版ではサンプル作品を展示しています。",
    tags: ["Auth.js", "Stripe", "Prisma", "Image Processing"],
    publishedAt: "2026-04-21",
  },
  {
    slug: "home-backup",
    axis: "operate",
    title: "スマホの写真と動画を自宅に残す自動バックアップ",
    summary:
      "スマホが故障してから、クラウドの容量が足りず数か月も同期が止まっていたと分かりました。今は帰宅して Wi-Fi につながると、写真と動画を自宅サーバーに送っています。",
    tags: ["Home Server", "Backup", "Proxmox"],
    publishedAt: "2026-04-21",
  },
  {
    slug: "deploy-automation",
    axis: "operate",
    title: "GitHub Actions で自宅サーバーへ自動デプロイ",
    summary:
      "更新のたびにコンテナの再起動順を調べずに済むよう、手順をコードにしました。main に push すると、テストから本番への反映まで同じ順序で進みます。",
    tags: ["CI/CD", "GitHub Actions", "Self-hosted Runner"],
    publishedAt: "2026-04-21",
  },
  {
    slug: "jr-hokkaido-pbl",
    axis: "research",
    title: "雪と寒さで鉄道の分岐器が切り替わらなくなる条件",
    summary:
      "ある駅の気温が全件 0.0℃ でした。観測地点の誤りを直し、降水量と気温の組み合わせで分岐器の不具合がどれだけ増えるかを調べました。",
    tags: ["Python", "Logistic Regression", "Data Analysis", "PBL"],
    publishedAt: "2026-06-23",
  },
  {
    slug: "research-workflow",
    axis: "research",
    title: "遺伝子ネットワークの制御実験を同じ条件で再現する方法",
    summary:
      "数週間前の実験をやり直すたびに、設定とログを探していました。乱数のシードと実験条件を保存し、学習から論文用の図の作成までをコマンドで再実行できるようにしました。",
    tags: ["Research", "Reproducibility", "Experiment Design"],
    publishedAt: "2026-04-21",
  },
  {
    slug: "agent-operations",
    axis: "operate",
    title: "自宅サーバーで常時稼働する Hermes Agent の担当範囲",
    summary:
      "コードの差分確認やテストの実行、デプロイ後の監視を AI エージェントに任せています。作業場所を取り違えた経験から、ファイルを編集する前に確認する項目を決めました。",
    tags: ["AI Agent", "Hermes Agent", "MCP", "LLM", "Operations"],
    publishedAt: "2026-11-10",
  },
  {
    slug: "transfer-line",
    axis: "research",
    title: "遺伝子ネットワークの制御方法を別のモデルに移す実験とその限界",
    summary:
      "モデル同士の対応付けを工夫すると、目標に到達する割合は上がりました。到達後にその状態を維持するのは難しく、ほかのモデルでの有効性も確かめられず、実験を保留にしました。",
    tags: ["Transfer Learning", "GNN", "PyTorch"],
    publishedAt: "2026-11-12",
  },
  {
    slug: "ai-research-agent",
    axis: "research",
    title: "実験記録とコードのずれを AI で調べる手順",
    summary:
      "実験をやり直して記録と照合すると、学習と評価に同じ状態を使っていた箇所が見つかりました。AI エージェントに再計算と点検を任せ、指摘は自分で確かめています。",
    tags: ["AI Agent", "Research", "Automation", "Reproducibility"],
    publishedAt: "2026-10-05",
  },
  {
    slug: "mathkb",
    axis: "operate",
    title: "MathKB｜手書きノートと研究文書を検索する MCP サーバー",
    summary:
      "日本語と英語の 25 問で、探している文書が検索結果の上位 8 件に入るかを比べました。モデルを替えると、上位に入った割合は 56% から 96% に上がりました。",
    tags: ["TypeScript", "PostgreSQL", "pgvector", "MCP", "RAG"],
    publishedAt: "2026-11-12",
  },
  {
    slug: "agent-profiles",
    axis: "operate",
    title: "Hermes Agent の履歴と記憶を分ける 5 つのプロファイル",
    summary:
      "開発と研究で別の会話の前提が混ざるのを防ぐため、用途ごとに履歴や記憶の保存先を分けました。ネットワークやパスワード保管庫は共有しています。",
    tags: ["Hermes Agent", "MCP", "cron"],
    publishedAt: "2026-11-26",
  },
  {
    slug: "agent-state-backup",
    axis: "operate",
    title: "AI エージェントの暗号化バックアップと送信を止める条件",
    summary:
      "作業途中の状態を保存できなかった日も、クラウドへの転送は続いていました。今は 11 本すべてが検査に通ったら転送し、転送に成功してから古い分を削除します。",
    tags: ["Backup", "SQLite", "git bundle"],
    publishedAt: "2026-11-26",
  },
  {
    slug: "shared-skills",
    axis: "operate",
    title: "AI エージェントの手順書を 66 本から 19 本へ",
    summary:
      "同じ名前の手順書が複数あると、共有のファイルよりも手元のコピーが優先されます。読み込み順を調べ、重複と使っていない手順書を整理しました。",
    tags: ["Hermes Agent", "Git", "Operations"],
    publishedAt: "2026-11-26",
  },
  {
    slug: "silent-failure-monitoring",
    axis: "operate",
    title: "cron の失敗通知だけでは分からない定期ジョブの未実行",
    summary:
      "起動しなかったジョブはエラー通知も出せません。そこで毎朝、前回の実行から何時間たったかを調べています。",
    tags: ["cron", "Heartbeat", "Monitoring"],
    publishedAt: "2026-11-26",
  },
  {
    slug: "secrets-boundary",
    axis: "operate",
    title: "AI にパスワードを渡さずにログインする方法",
    summary:
      "人が保管庫のロックを解除し、AI エージェントはどのログイン情報を使うかだけを指定します。パスワードは保管庫から入力欄に直接入ります。",
    tags: ["AI Agent", "Secrets Management", "TOTP"],
    publishedAt: "2026-11-26",
  },
  {
    slug: "agent-cli-nightly",
    axis: "operate",
    title: "コーディング支援 CLI の夜間更新と 2 回のロールバック",
    summary:
      "Claude Code や Codex など 3 本の開発ツールを毎晩更新しています。65 晩で 2 回、認証切れで更新後のテストに失敗し、前のバージョンに戻しました。",
    tags: ["CLI", "Smoke Test", "Automation"],
    publishedAt: "2026-11-26",
  },
  {
    slug: "lcm-misread",
    axis: "operate",
    title: "AI エージェントの会話が 12 件も未圧縮と表示された理由",
    summary:
      "集計に残った 12 件の ID をログと照合すると、すべてレビュー用に複製した会話でした。この複製では初めから圧縮を無効にしていました。",
    tags: ["LCM", "Telemetry", "Monitoring"],
    publishedAt: "2026-11-27",
  },
];

export function getCaseBySlug(slug: string) {
  return caseItems.find((item) => item.slug === slug);
}

/** 新しい順。同じ日のものはデータに書いた順 */
export function getRecentCases(limit: number) {
  return caseItems
    .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}

/** 軸ごとの事例。新しい順 */
export function getCasesByAxis(axis: Axis) {
  return caseItems
    .filter((item) => item.axis === axis)
    .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** 軸ごとの表示名と、その軸を扱うトップレベルページ、事例一覧での見出し */
export const AXES: Record<
  Axis,
  { label: string; filterLabel: string; section: string; href: string; casesTitle: string }
> = {
  build: {
    label: "Build",
    filterLabel: "開発",
    section: "Works",
    href: "/works",
    casesTitle: "開発の事例",
  },
  operate: {
    label: "Operate",
    filterLabel: "運用",
    section: "Engineering",
    href: "/engineering",
    casesTitle: "運用の事例",
  },
  research: {
    label: "Research",
    filterLabel: "研究・分析",
    section: "Research",
    href: "/research",
    casesTitle: "研究・分析の事例",
  },
};
