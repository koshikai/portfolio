/** 事例の図のデータ。表示は `components/CaseFigure.tsx` */

export interface FlowBox {
  title: string;
  note?: string;
  /** 待機用・失敗時など、主な流れから外れる箱。薄い面で出す */
  aside?: boolean;
}

export interface FlowFigure {
  /** 読み上げ用の説明 */
  label: string;
  /** 左から右（狭い画面では上から下）へ進む段。配列の段は箱を縦に積む */
  stages: (FlowBox | FlowBox[])[];
  caption?: string;
}

/** 記事の題のすぐ下に出す図。キーは事例の slug */
export const caseFlows: Record<string, FlowFigure> = {
  "agent-cli-nightly": {
    label: "毎晩の自動更新の流れ",
    stages: [
      { title: "本体を更新", note: "毎晩 03:00" },
      { title: "自前パッチの逆適用チェック", note: "上流に未反映の 1 本を毎回検証" },
      { title: "CLI 3 本を更新", note: "04:00。Claude Code、Codex、もう 1 つの CLI" },
      { title: "スモークテスト", note: "更新後の動作を確かめ、成否を記録" },
    ],
  },
  "agent-operations": {
    label: "入口からエージェントに入り、状態を保存して毎日退避する流れ",
    stages: [
      { title: "3 つの入口", note: "CLI、デスクトップ、メッセージング" },
      { title: "Hermes Agent", note: "LXC 1 台で常駐" },
      { title: "プロファイル別に保存", note: "状態、会話ログ、記憶、スキル" },
      { title: "暗号化して退避", note: "毎日 01:45。Google Drive へ" },
    ],
  },
  "agent-profiles": {
    label: "1 つのゲートウェイが 5 つのプロファイルを束ね、一部を分離し、一部を共有する構成",
    stages: [
      { title: "常駐ゲートウェイ", note: "1 プロセス。操作時は -p で対象を明示" },
      { title: "5 つのプロファイル", note: "統括、開発、個人、研究、ほか 1 つ" },
      [
        {
          title: "プロファイル別に分離",
          note: "履歴 DB、記憶 DB、スキル選択、cron、MCP",
        },
        {
          title: "全プロファイルで共有",
          note: "スキル実体、ネットワーク、パスワード保管庫のセッション",
          aside: true,
        },
      ],
    ],
  },
  "agent-state-backup": {
    label: "取得した 10 本をすべて検証し、合格したときだけクラウドへ送る流れ",
    stages: [
      { title: "10 本に圧縮", note: "毎日 01:45。約 1.8 GiB" },
      { title: "送る前に全本を検証", note: "gzip -t と tar -tzf" },
      [
        {
          title: "全本合格なら暗号化して転送",
          note: "約 13 分。リモート 14 日、ローカル 3 世代を保持",
        },
        { title: "1 本でも失敗なら中断", note: "旧世代を残す", aside: true },
      ],
    ],
  },
  "ai-research-agent": {
    label: "条件を固定し、検証をエージェントに任せ、結論は自分で決める流れ",
    stages: [
      { title: "条件を先に固定", note: "結果を見る前にハッシュを残す" },
      [
        { title: "実験の再現実行" },
        { title: "記録値との突き合わせ" },
        { title: "選定規則の再計算" },
        { title: "実装の監査" },
      ],
      { title: "採否と結論は自分で決める", note: "エージェントは判断の材料を揃えて報告する" },
    ],
  },
  "deploy-automation": {
    label: "push から自宅サーバーのコンテナ更新までの流れ",
    stages: [
      { title: "main に push" },
      { title: "GitHub Actions で検証", note: "Lint、テスト、型チェック" },
      { title: "イメージをビルド", note: "GHCR へ送る" },
      { title: "自宅の runner が反映", note: "Compose の定義どおりにコンテナを更新" },
    ],
  },
  "home-backup": {
    label: "スマートフォンの写真を自宅サーバーへ送り、世代を残す流れ",
    stages: [
      { title: "スマートフォンで撮影" },
      { title: "自宅 Wi-Fi で自動転送" },
      { title: "Proxmox のサーバー", note: "写真と動画を保管" },
      [
        { title: "日次の増分バックアップ" },
        { title: "週次の世代保持" },
      ],
    ],
  },
  "immich-distributed": {
    label: "Immich 本体は LXC に置き、機械学習の推論だけを Windows PC の GPU へ送る構成",
    stages: [
      { title: "スマホとブラウザ" },
      { title: "リバースプロキシ", note: "HTTPS、WebSocket" },
      { title: "Immich 3.4.1", note: "LXC。PostgreSQL と Redis も同居" },
      [
        { title: "Windows PC の GPU", note: "顔検出、画像検索、文字認識の推論" },
        { title: "LXC 内の機械学習", note: "待機用。常用しない", aside: true },
      ],
    ],
  },
  "lcm-misread": {
    label: "圧縮を切った fork が集計に混ざり、未圧縮が 12 会話あるように見えた構造",
    stages: [
      [
        { title: "本会話", note: "閾値超過の未圧縮は 0 件" },
        { title: "レビュー用 fork", note: "ホスト側で圧縮を無効化", aside: true },
      ],
      { title: "telemetry の集計", note: "本会話と fork の会話 ID が混ざる" },
      { title: "未圧縮が 12 会話に見えた", note: "12 会話はすべて fork" },
    ],
  },
  mathkb: {
    label: "3 つのクライアントが 1 つの MCP サーバーから PostgreSQL と埋め込み推論を使う構成",
    stages: [
      { title: "AI エージェント", note: "Claude Code、Codex、Hermes" },
      { title: "リバースプロキシ", note: "HTTPS" },
      { title: "MCP サーバー", note: "11 ツール。IP ごとに毎分 60 回まで" },
      [
        { title: "PostgreSQL", note: "ノートと研究文書の 2 スキーマ" },
        { title: "埋め込み推論", note: "bge-m3。別プロセス" },
      ],
    ],
  },
  "research-workflow": {
    label: "設定から論文の図までをコマンドで回す流れ",
    stages: [
      { title: "設定を YAML に固定", note: "乱数種と出力先も含める" },
      { title: "CLI で学習と評価" },
      { title: "run ごとに保存", note: "結果を 1 つのディレクトリにまとめる" },
      { title: "図を生成", note: "論文の図もスクリプトから作り直せる" },
    ],
  },
  "secrets-boundary": {
    label: "パスワード保管庫から入力欄へ値を直接入れ、エージェントには参照だけを渡す構成",
    stages: [
      { title: "人", note: "解錠、手動ロック、2FA" },
      { title: "パスワード保管庫", note: "解錠は 1 か所、1 回 30 分" },
      [
        { title: "ページの入力欄", note: "値と TOTP を直接入力" },
        { title: "AI エージェント", note: "渡すのは参照だけ", aside: true },
      ],
    ],
    caption:
      "エージェントは参照だけで操作を指示します。返ってくる出力に値が含まれていれば、完全一致で伏せ字にします。",
  },
  "shared-skills": {
    label: "project、local、external の優先順位でスキルを探し、各プロファイルで選ぶ流れ",
    stages: [
      { title: "project", note: "最優先。作業対象のリポジトリ側" },
      { title: "local", note: "プロファイル固有。同名なら共有側は無視される" },
      { title: "external", note: "共有 git の 38 本。毎晩 02:15 に自動コミット" },
      { title: "各プロファイルで選択", note: "重複、更新待ち、孤立 lock はどれも 0 件" },
    ],
  },
  "silent-failure-monitoring": {
    label: "OS の cron 6 本を、失敗時の通知と dead-man チェックの 2 系統で見張る構成",
    stages: [
      { title: "OS の cron 6 本", note: "共通ラッパーでロックし、heartbeat を更新" },
      [
        { title: "失敗時の通知", note: "実行して失敗した異常" },
        { title: "dead-man チェック", note: "毎朝 10:30。36 時間と 168 時間で判定" },
      ],
      { title: "異常時だけ通知" },
    ],
  },
  "transfer-line": {
    label: "粗いモデルで学んだ方策を詳しいモデルへ移し、到達と維持で評価する流れ",
    stages: [
      { title: "粗いモデルで方策を学ぶ", note: "節点への介入" },
      { title: "詳しいモデルへ移す", note: "対応付け、蒸留" },
      { title: "到達と維持で評価" },
      { title: "理由を残して閉じる", note: "移せないとき", aside: true },
    ],
  },
};

/** 記事の途中に置く図。MDX から `<CaseFlow name="..." />` で呼ぶ */
export const inlineFlows = {
  "agent-ssh": {
    label: "常駐エージェントから SSH 越しに 3 台を操作する構成",
    stages: [
      { title: "Hermes Agent", note: "SSH 越しに操作" },
      [
        { title: "Proxmox のホスト" },
        { title: "作業用の Windows" },
        { title: "WSL（Ubuntu）" },
      ],
    ],
  },
  "smoke-offline": {
    label: "記録を端末に保存してから PostgreSQL に同期し、集計を AI コーチへ渡す流れ",
    stages: [
      { title: "3D の箱から 1 本を記録", note: "演出の前に端末へ保存" },
      { title: "IndexedDB のキュー", note: "圏外でも保存し、復帰時に自動で再送" },
      { title: "PostgreSQL", note: "operation_id で重複登録を防ぐ" },
      { title: "AI コーチ", note: "直近 4 週間、開封中の箱、支出を要約して渡す" },
    ],
  },
} satisfies Record<string, FlowFigure>;

/** MathKB の検索経路を足したときの Recall@8 */
export const recallSteps = [
  { label: "ベクトルだけ", value: 0.6, display: "0.60" },
  { label: "キーワードを追加", value: 0.64, display: "0.64" },
  { label: "文書要約を追加", value: 0.72, display: "0.72" },
  { label: "英語訳を追加", value: 0.96, display: "0.96" },
];
