---
name: koshikai-cases
description: Browse and read technical case studies across Build, Operate, and Research on koshikai.dev.
---

# koshikai.dev Case Studies Skill

Use this skill to list and read the 11 in-depth technical case studies published on **koshikai.dev** (`https://koshikai.dev/cases`).

## Available Case Studies by Axis

### Build (`/works`)
- `/cases/smoke-it` — Smoke it.: 3D の箱から 1 本ずつ記録する、AI コーチ付き喫煙記録 PWA
- `/cases/karigallery` — KariGallery: 決済まで作って販売は見送ったイラストギャラリー

### Operate (`/engineering`)
- `/cases/immich-distributed` — 分散インフラ基盤の構築と運用 (Proxmox + GPU Offloading)
- `/cases/home-backup` — スマホの写真を自宅サーバーに残す自動バックアップ
- `/cases/deploy-automation` — git push だけで自宅サーバーに反映する自動デプロイ (GitHub Actions + self-hosted runner)
- `/cases/agent-operations` — 自宅サーバーに常駐する AI エージェントの運用 (Hermes Agent on LXC)
- `/cases/mathkb` — 手書きノートと研究文書を AI から検索できる MathKB (pgvector + RRF Hybrid Search)

### Research (`/research`)
- `/cases/research-workflow` — 遺伝子ネットワークの研究と、やり直せる実験環境
- `/cases/jr-hokkaido-pbl` — 雪と寒さで線路の分岐器が切り替わらなくなる条件の分析
- `/cases/ai-research-agent` — 実験結果の検証を AI エージェントに任せる仕組み
- `/cases/transfer-line` — 学習した制御方法の転移を試し、研究を閉じるまでの記録

## Fetching a Case Study as Markdown

Send a `GET` request with `Accept: text/markdown`:

```http
GET https://koshikai.dev/cases/mathkb HTTP/1.1
Accept: text/markdown
```
