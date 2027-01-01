import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useFirstView } from "@/lib/use-in-view";
import "@/styles/home-stages.css";

const PINGS = 3;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** 実際に自宅のサーバーへ問い合わせ、往復にかかった時間を返す */
async function ping() {
  const start = performance.now();
  const res = await fetch("/healthz", { cache: "no-store" });
  await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Math.max(1, Math.round(performance.now() - start));
}

function Rack() {
  return (
    <svg className="stage-rack" viewBox="0 0 200 168" aria-hidden="true" focusable="false">
      {[0, 1, 2].map((unit) => (
        <g key={unit} transform={`translate(0 ${unit * 58})`}>
          <rect width="200" height="52" rx="6" fill="var(--ink)" />
          <path
            d="M20 17v18m9-18v18m9-18v18m9-18v18m9-18v18m9-18v18m9-18v18m9-18v18"
            stroke="var(--bg)"
            strokeWidth="3"
            opacity=".35"
          />
          {[0, 1, 2].map((led) => (
            <circle
              key={led}
              className="stage-led"
              cx={140 + led * 18}
              cy="26"
              r="5"
              style={{ "--i": unit * 3 + led } as React.CSSProperties}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

/**
 * トップの自宅サーバー欄。push から閲覧者に届くまでを 1 本の線で見せ、
 * 終点にはその場で測った往復時間を出す。画面に入ったときに 3 回だけ測って止まる。
 */
export function HomeServer() {
  const rackRef = useRef<HTMLDivElement>(null);
  const runRef = useRef(0);
  const [phase, setPhase] = useState<"idle" | "push" | "ping" | "done" | "error">("idle");
  // trip は push、beat は応答の回数。key に使い、線の動きを毎回最初から流す
  const [trip, setTrip] = useState(0);
  const [beat, setBeat] = useState(0);
  const [ms, setMs] = useState<number | null>(null);
  const running = phase === "push" || phase === "ping";

  const run = useCallback(async () => {
    const id = ++runRef.current;
    const stale = () => runRef.current !== id;
    setPhase("push");
    setTrip((n) => n + 1);
    setBeat(0);
    setMs(null);
    await wait(900);
    try {
      for (let i = 0; i < PINGS; i++) {
        if (stale()) return;
        const value = await ping();
        if (stale()) return;
        setPhase("ping");
        setBeat((n) => n + 1);
        setMs(value);
        await wait(800);
      }
      if (!stale()) setPhase("done");
    } catch {
      if (stale()) return;
      setBeat(0);
      setMs(null);
      setPhase("error");
    }
  }, []);

  // 縦に並ぶスマホでは、サーバーの図が見えてから始める
  useFirstView(rackRef, run, 0.9);
  useEffect(() => () => { runRef.current++; }, []);

  return (
    <section id="operate" className="rdx-wrap rdx-section" aria-labelledby="rdx-operate-heading">
      <h2 id="rdx-operate-heading" className="stage-title">
        <span>このページは</span>
        <span>自宅のサーバーから届いています</span>
      </h2>

      <div className="stage-flow" data-phase={phase}>
        <div className="stage-stop">
          <code className="stage-command">git push</code>
        </div>
        <div className="stage-wire" aria-hidden="true">
          {phase !== "idle" && <span key={trip} className="stage-pulse" />}
        </div>
        <div ref={rackRef} className="stage-stop">
          <Rack />
          <p>自宅のサーバー</p>
        </div>
        <div className="stage-wire" aria-hidden="true">
          {beat > 0 && <span key={beat} className="stage-pulse" />}
        </div>
        <div className="stage-stop stage-stop--end">
          <p className="stage-number" aria-hidden="true" data-empty={ms === null ? "" : undefined}>
            {ms ?? "—"}
            {ms !== null && <span>ms</span>}
          </p>
          <p>{phase === "error" ? "応答を測れませんでした" : "あなたのブラウザとの往復"}</p>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {phase === "done" && `自宅のサーバーとの往復は ${ms} ミリ秒でした`}
        {phase === "error" && "応答を測れませんでした"}
      </p>

      <div className="stage-foot">
        <p>push するとビルドが走り、自宅の Proxmox まで自動で届きます。</p>
        <div className="stage-links">
          <Link to="/engineering" className="rdx-more">
            サーバーの構成を見る
          </Link>
          <button type="button" className="rdx-more" disabled={running} onClick={() => void run()}>
            もう一度測る
          </button>
        </div>
      </div>
    </section>
  );
}
