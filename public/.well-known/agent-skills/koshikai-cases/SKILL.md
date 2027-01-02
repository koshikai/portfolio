---
name: koshikai-cases
description: Browse and read technical case studies across Build, Operate, and Research on koshikai.dev.
---

# koshikai.dev Case Studies Skill

Use this skill to list and read the 18 in-depth technical case studies published on **koshikai.dev** (`https://koshikai.dev/cases`).

## Available Case Studies by Axis

### Build (`/works`)
- `/cases/smoke-it` — Smoke it.｜3D の箱から 1 本ずつ取り出す喫煙記録アプリ
- `/cases/karigallery` — KariGallery で決済を実装して販売を見送った理由

### Operate (`/engineering`)
- `/cases/immich-distributed` — Immich の写真スキャンを数日から数時間に短縮
- `/cases/home-backup` — スマホの写真と動画を自宅に残す自動バックアップ
- `/cases/deploy-automation` — GitHub Actions で自宅サーバーへ自動デプロイ
- `/cases/agent-operations` — 自宅サーバーで常時稼働する Hermes Agent の担当範囲
- `/cases/mathkb` — MathKB｜手書きノートと研究文書を検索する MCP サーバー
- `/cases/agent-profiles` — Hermes Agent の履歴と記憶を分ける 5 つのプロファイル
- `/cases/agent-state-backup` — AI エージェントの暗号化バックアップと送信を止める条件
- `/cases/shared-skills` — AI エージェントの手順書を 66 本から 19 本へ
- `/cases/silent-failure-monitoring` — cron の失敗通知だけでは分からない定期ジョブの未実行
- `/cases/secrets-boundary` — AI にパスワードを渡さずにログインする方法
- `/cases/agent-cli-nightly` — コーディング支援 CLI の夜間更新と 2 回のロールバック
- `/cases/lcm-misread` — AI エージェントの会話が 12 件も未圧縮と表示された理由

### Research (`/research`)
- `/cases/jr-hokkaido-pbl` — 雪と寒さで鉄道の分岐器が切り替わらなくなる条件
- `/cases/research-workflow` — 遺伝子ネットワークの制御実験を同じ条件で再現する方法
- `/cases/transfer-line` — 遺伝子ネットワークの制御方法を別のモデルに移す実験とその限界
- `/cases/ai-research-agent` — 実験記録とコードのずれを AI で調べる手順

## Fetching a Case Study as Markdown

Send a `GET` request with `Accept: text/markdown`:

```http
GET https://koshikai.dev/cases/mathkb HTTP/1.1
Accept: text/markdown
```
