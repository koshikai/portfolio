/**
 * Engineering（build をどう支え、どう operate しているか）のデータ。
 *
 * 掲載ルール: 実際に使った技術だけを載せる。各行の evidence は、
 * そのツールを使った作品・事例・このサイト自体へのリンクで裏付ける。
 * 監視基盤（observability）は現時点では載せない。
 */

export interface Evidence {
  label: string;
  href: string;
}

export interface Capability {
  area: string;
  tools: string[];
  evidence: Evidence[];
}

const SMOKE_IT: Evidence = { label: "Smoke it.", href: "/cases/smoke-it" };
const KARIGALLERY: Evidence = { label: "KariGallery", href: "/cases/karigallery" };
const RESEARCH_AGENT: Evidence = { label: "研究エージェント", href: "/cases/ai-research-agent" };
const AGENT_OPS: Evidence = { label: "常駐エージェント運用", href: "/cases/agent-operations" };
const THIS_SITE: Evidence = { label: "このサイト", href: "/engineering#pipeline" };
const HOMELAB: Evidence = { label: "Immich の GPU オフロード", href: "/cases/immich-distributed" };
const DEPLOY: Evidence = { label: "デプロイ自動化", href: "/cases/deploy-automation" };
const MATHKB: Evidence = { label: "MathKB", href: "/cases/mathkb" };
const AGENT_PROFILES: Evidence = { label: "5 プロファイル分離", href: "/cases/agent-profiles" };
const SHARED_SKILLS: Evidence = { label: "共有スキルの集約", href: "/cases/shared-skills" };
const SECRETS_BOUNDARY: Evidence = { label: "秘密を見せないログイン", href: "/cases/secrets-boundary" };
const AGENT_BACKUP: Evidence = { label: "状態の日次バックアップ", href: "/cases/agent-state-backup" };
const LCM_MISREAD: Evidence = { label: "圧縮監視の計測取り違え", href: "/cases/lcm-misread" };

export const capabilities: Capability[] = [
  {
    area: "Frontend",
    tools: ["TypeScript", "React", "TanStack Start", "Three.js", "PWA"],
    evidence: [SMOKE_IT, KARIGALLERY, THIS_SITE],
  },
  {
    area: "Backend",
    tools: ["Node.js", "Python", "FastAPI", "Auth.js"],
    evidence: [SMOKE_IT, KARIGALLERY],
  },
  {
    area: "Database",
    tools: ["PostgreSQL", "Prisma", "pgvector"],
    evidence: [SMOKE_IT, KARIGALLERY, MATHKB],
  },
  {
    area: "Infrastructure",
    tools: ["Linux", "Docker", "Proxmox", "Nginx", "self-hosting"],
    evidence: [HOMELAB, THIS_SITE, AGENT_BACKUP],
  },
  {
    area: "CI/CD",
    tools: ["Git", "GitHub Actions", "GHCR", "self-hosted runner"],
    evidence: [DEPLOY, THIS_SITE],
  },
  {
    area: "AI",
    tools: ["LLM", "AI エージェント", "MCP"],
    evidence: [SMOKE_IT, RESEARCH_AGENT, AGENT_OPS, AGENT_PROFILES, SHARED_SKILLS, SECRETS_BOUNDARY, LCM_MISREAD, HOMELAB, MATHKB],
  },
];

interface HomelabUnit {
  id: string;
  layer: string;
  items: { name: string; href?: string }[];
}

/**
 * 自宅サーバーの構成図（/engineering）。units は上の段から順に並べる。
 * IP アドレス・機種名・監視系は載せない。
 */
export const homelab = {
  entry: { name: "Cloudflare Tunnel", role: "インターネットから" },
  units: [
    { id: "proxy", layer: "プロキシ / DNS", items: [{ name: "Nginx Proxy Manager" }, { name: "AdGuard Home" }] },
    {
      id: "apps",
      layer: "アプリ",
      items: [
        { name: "koshikai.dev", href: "/engineering#pipeline" },
        { name: "Smoke it.", href: "/cases/smoke-it" },
        { name: "KariGallery", href: "/cases/karigallery" },
        { name: "Nextcloud" },
      ],
    },
    {
      id: "data",
      layer: "データ",
      items: [{ name: "PostgreSQL" }, { name: "Immich", href: "/cases/immich-distributed" }],
    },
    { id: "base", layer: "基盤", items: [{ name: "Proxmox VE" }, { name: "LXC" }, { name: "Docker" }] },
  ] satisfies HomelabUnit[] as HomelabUnit[],
  offload: { name: "GPU マシン", role: "写真の機械学習処理" },
};

/** このサイトのデプロイ経路。.github/workflows/deploy.yml と一致させる */
export const pipelineSteps = [
  {
    label: "git push",
    summary: "docs/** と *.md 以外の変更を main ブランチへ push すると、Build and Deploy ワークフローが起動します。",
    spec: "branches: [main] / concurrency: cancel-in-progress",
  },
  {
    label: "GitHub Actions",
    summary: "ubuntu-latest 上の Bun 1.3.13 で lint・型チェック・Vitest を実行し、lockfile 変更時は bun audit で依存を検査します。",
    spec: "bun run lint && bun run typecheck && bun run test --run",
  },
  {
    label: "Docker build",
    summary: "Docker Buildx と GitHub Actions キャッシュを使い、Node.js 22 ベースの本番用マルチステージイメージをビルドします。",
    spec: "docker/build-push-action@v6 (cache-from: type=gha)",
  },
  {
    label: "GHCR",
    summary: "ビルド済みイメージにコミット SHA と latest のタグを付けて GitHub Container Registry へプッシュします。",
    spec: "ghcr.io/koshikai/portfolio-app",
  },
  {
    label: "self-hosted runner",
    summary: "自宅 Proxmox 上で稼働する self-hosted runner がデプロイジョブを受け取り、compose 定義と環境変数を同期します。",
    spec: "runs-on: self-hosted -> ~/deploy/portfolio",
  },
  {
    label: "Docker Compose",
    summary: "最新イメージを pull し、docker compose up -d --remove-orphans でコンテナを入れ替えます。24 時間超の古いイメージも自動整理します。",
    spec: "docker compose -p portfolio pull && up -d",
  },
  {
    label: "/healthz",
    summary: "稼働中の SSR サーバーが GET /healthz に対して JSON（{\"ok\":true}）を返し、疎通できる状態を保ちます。",
    spec: "GET /healthz -> 200 OK",
    isHealthcheck: true,
  },
];
