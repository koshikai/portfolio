import "@/styles/page-figures.css";

/** 窓の位置。ここから太陽を見上げて、手前の建物に隠れるかを判定する */
const WINDOW = { x: 196, y: 372 };
const GROUND = 520;
const ORBIT = { cx: 420, cy: 560, rx: 372, ry: 480 };
const HOME = { x: 72, y: 250, w: 124 };
const NEIGHBORS = [
  { x: 372, y: 336, w: 92 },
  { x: 496, y: 196, w: 124 },
  { x: 652, y: 400, w: 84 },
];
const SUNS = 13;

const angleTo = (x: number, y: number) => Math.atan2(WINDOW.y - y, x - WINDOW.x);

/** 窓から見て、建物の稜線がいちばん高くなる角度。太陽がこれより上にあれば日が当たる */
const skyline = Math.max(...NEIGHBORS.map((b) => angleTo(b.x, b.y)));

const suns = Array.from({ length: SUNS }, (_, i) => {
  const t = Math.PI * (0.06 + (0.88 * i) / (SUNS - 1));
  const x = ORBIT.cx + ORBIT.rx * Math.cos(t);
  const y = ORBIT.cy - ORBIT.ry * Math.sin(t);
  const angle = angleTo(x, y);
  return { x, y, lit: angle > skyline && angle < Math.PI / 2 };
});
const lit = suns.filter((sun) => sun.lit);
const beam = [WINDOW, ...lit].map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

/**
 * ひだまりマップの模式図。太陽の通り道のうち、窓から見えるところだけを緑にする。
 * 実際の画面ではなく仕組みの図。遮蔽の判定は上の座標から計算していて、手で塗り分けていない。
 */
export function SunPathDiagram({ steps }: { steps: string[] }) {
  return (
    <div className="rdx-work-media sunpath">
      <svg
        viewBox="0 0 860 560"
        role="img"
        aria-label="太陽の通り道のうち、手前の建物に隠れない時間だけ窓に日が当たることを示す模式図"
      >
        <polygon points={beam} className="sunpath-beam" />
        <path
          d={`M${ORBIT.cx - ORBIT.rx} ${ORBIT.cy}A${ORBIT.rx} ${ORBIT.ry} 0 0 1 ${ORBIT.cx + ORBIT.rx} ${ORBIT.cy}`}
          className="sunpath-orbit"
        />
        {suns.map((sun) => (
          <circle
            key={sun.x}
            cx={sun.x}
            cy={sun.y}
            r={sun.lit ? 17 : 9}
            className={sun.lit ? "sunpath-sun" : "sunpath-shade"}
          />
        ))}
        {NEIGHBORS.map((b) => (
          <rect key={b.x} x={b.x} y={b.y} width={b.w} height={GROUND - b.y} className="sunpath-building" />
        ))}
        <rect x={HOME.x} y={HOME.y} width={HOME.w} height={GROUND - HOME.y} className="sunpath-home" />
        <rect x={WINDOW.x - 12} y={WINDOW.y - 30} width="12" height="60" className="sunpath-window" />
        <rect x="0" y={GROUND} width="860" height="40" className="sunpath-ground" />
      </svg>
      <ol className="sr-only" aria-label="構成">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </div>
  );
}
