import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { mountConverge } from "@/lib/converge-canvas";
import { featuredResearch } from "@/lib/research";
import { useFirstView } from "@/lib/use-in-view";
import "@/styles/home-stages.css";

/** 初期状態の数。結果の数値 "128/128"（到達数 / 全状態）から取る */
const STATES = Number(featuredResearch[0].metric?.value.split("/")[1]);

/**
 * トップの研究欄。128 通りの初期状態がすべて目標へ着いた結果を、点の流れと数で見せる。
 * 画面に入ったときに 1 回だけ流れて止まる。動きを減らす設定では、着いた状態を最初から出す。
 */
export function HomeResearch() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ReturnType<typeof mountConverge> | null>(null);
  const [arrived, setArrived] = useState(STATES);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === "undefined") return;
    const scene = mountConverge(canvas, STATES, setArrived);
    sceneRef.current = scene;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) scene.finish();
    else setArrived(0);
    return () => {
      sceneRef.current = null;
      scene.dispose();
    };
  }, []);

  const play = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scene.finish();
      return;
    }
    setPlaying(true);
    scene.play(() => setPlaying(false));
  }, []);

  useFirstView(canvasRef, play, 0.5);

  return (
    <section id="research" className="stage-field" aria-labelledby="rdx-research-heading">
      <div className="rdx-wrap">
        <h2 id="rdx-research-heading" className="stage-title">
          {STATES} 通りの状態をすべて目標へ導く
        </h2>

        <div className="stage-converge">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`${STATES} 通りの初期状態が、すべて 1 つの目標に集まる模式図`}
          />
          <p className="stage-number">
            <span className="sr-only">{`${STATES} 通り中 ${STATES} 通りが到達`}</span>
            <b aria-hidden="true">{arrived}</b>
            <span aria-hidden="true">/{STATES}</span>
          </p>
        </div>

        <div className="stage-foot">
          <p>
            遺伝子のオンとオフを模したモデルを、強化学習で制御する研究です。休薬期間の制約を守ったまま、どの状態から始めても目標に着きました（未発表の結果）。
          </p>
          <div className="stage-links">
            <Link to="/research" className="rdx-more">
              研究の中身を見る
            </Link>
            <button type="button" className="rdx-more" disabled={playing} onClick={play}>
              もう一度動かす
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
