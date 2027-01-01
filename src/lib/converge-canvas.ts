/**
 * 初期状態の点が、線を引きながら 1 つの目標へ集まる模式図。
 * 点の数は実際の状態数に合わせるが、並びと到着の順は表示用で、計算結果ではない。
 */

const TRAVEL = 1.3;
const SPREAD = 2.9;
const SEGMENTS = 28;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => (n < 0.5 ? 4 * n ** 3 : 1 - (-2 * n + 2) ** 3 / 2);

type Point = [number, number];

function bezier(a: Point, b: Point, c: Point, d: Point, t: number): Point {
  const u = 1 - t;
  const at = (i: 0 | 1) =>
    u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i];
  return [at(0), at(1)];
}

/** 横長なら左から右へ、縦長なら上から下へ流す */
function layout(count: number, width: number, height: number) {
  const vertical = width < height * 1.15;
  const lanes = 16;
  const ranks = Math.ceil(count / lanes);
  const pad = 8;
  const across = vertical ? width : height;
  const along = vertical ? height : width;
  const depth = along * (vertical ? 0.36 : 0.34);
  const goalRadius = vertical ? 13 : 16;
  const end = along - goalRadius - 2;
  const place = (x: number, y: number): Point => (vertical ? [y, x] : [x, y]);

  const paths = Array.from({ length: count }, (_, i) => {
    const lane = i % lanes;
    const rank = Math.floor(i / lanes);
    const x = pad + (rank / Math.max(1, ranks - 1)) * depth;
    const y = pad + (lane / (lanes - 1)) * (across - pad * 2);
    const points = Array.from({ length: SEGMENTS + 1 }, (_, s) =>
      bezier(
        place(x, y),
        place(x + (end - x) * 0.5, y),
        place(x + (end - x) * 0.55, across / 2),
        place(end, across / 2),
        s / SEGMENTS,
      ),
    );
    // 隣どうしが同時に動かないよう、互いに素な歩幅で順番を散らす
    return { points, delay: (((i * 53) % count) / count) * SPREAD };
  });
  return { paths, goal: place(end, across / 2), goalRadius };
}

export function mountConverge(
  canvas: HTMLCanvasElement,
  count: number,
  onArrive: (arrived: number) => void,
) {
  const ctx = canvas.getContext("2d");
  let scene = layout(count, 1, 1);
  let time = 0;
  let frame = 0;

  function draw() {
    if (!ctx) return;
    const { paths, goal, goalRadius } = scene;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ctx.strokeStyle = getComputedStyle(canvas).color;
    ctx.lineWidth = 1;
    let arrived = 0;

    for (const { points, delay } of paths) {
      const p = ease(clamp01((time - delay) / TRAVEL));
      if (p >= 1) arrived++;
      const head = p * SEGMENTS;
      const whole = Math.floor(head);
      const from = points[whole];
      const to = points[Math.min(SEGMENTS, whole + 1)];
      const tip: Point = [
        from[0] + (to[0] - from[0]) * (head - whole),
        from[1] + (to[1] - from[1]) * (head - whole),
      ];

      if (p > 0) {
        ctx.globalAlpha = 0.34;
        ctx.beginPath();
        ctx.moveTo(...points[0]);
        for (let s = 1; s <= whole; s++) ctx.lineTo(...points[s]);
        ctx.lineTo(...tip);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(...points[0], 3, 0, Math.PI * 2);
      ctx.fill();
      if (p > 0 && p < 1) {
        ctx.beginPath();
        ctx.arc(...tip, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(...goal, goalRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(...goal, goalRadius * Math.sqrt(arrived / count), 0, Math.PI * 2);
    ctx.fill();
    return arrived;
  }

  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    scene = layout(count, width, height);
    draw();
  });
  resize.observe(canvas);

  return {
    /** 動かさず、全部が着いた状態にする */
    finish() {
      cancelAnimationFrame(frame);
      time = SPREAD + TRAVEL;
      draw();
      onArrive(count);
    },
    play(onDone: () => void) {
      cancelAnimationFrame(frame);
      const start = performance.now();
      let last = -1;
      const tick = (now: number) => {
        time = Math.max(0, (now - start) / 1000);
        const arrived = draw() ?? count;
        if (arrived !== last) onArrive((last = arrived));
        if (arrived < count) frame = requestAnimationFrame(tick);
        else onDone();
      };
      frame = requestAnimationFrame(tick);
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
    },
  };
}
