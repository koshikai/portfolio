# 出自（vendored 外部スキル）

AI が作りがちな定型のデザインを避け、既存の画面を点検・改善するための Agent Skill。第三者製スキルをそのまま同梱している（リポジトリ側で改変していない）。

- 上流: https://github.com/pbakaus/impeccable
- 取得元: コミット `af94057be30c3c1363977fe945dbef530aad1c37`（スキル v4.13.22、エンジン 0.1.57）
- 取得日: 2027-01-01
- 取得範囲: 上流の `.agents/skills/impeccable/` を丸ごとと、`LICENSE`・`NOTICE.md`
- ライセンス: Apache-2.0

## 実行時の前提

`scripts/impeccable`（Windows は `impeccable.cmd`）は、初回に検出器の実行ファイルを GitHub Releases から `~/.impeccable/bin/` へ取得し、`scripts/engine-checksums.txt` の SHA-256 と照合してから動く。編集のたびに検出器を走らせるフックは入れていない。
