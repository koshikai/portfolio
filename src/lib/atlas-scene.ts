import * as T from "three";

export type AtlasChapter = "works" | "operate" | "research" | null;

/** 3 層モデル全体の重心高さ。回転とカメラ注視点をここに揃える */
const PIVOT_Y = 1.6;
const ASSEMBLE_MS = 1680;
const IDLE_PULSE_CYCLE_MS = 4200;
const IDLE_PULSE_DURATION_MS = 1100;

export function mountAtlasScene(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xfff0da, 0x849597, 2.4));
  const sun = new T.DirectionalLight(0xfff5e0, 2.55);
  sun.position.set(-4, 9, 4);
  scene.add(sun);
  const edge = new T.DirectionalLight(0xc2def5, 1.1);
  edge.position.set(4, 3, -5);
  scene.add(edge);

  const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 70);
  camera.position.set(8.3, 9.0, 11);
  camera.lookAt(0, PIVOT_Y, 0);

  const tower = new T.Group();
  tower.position.y = PIVOT_Y;
  scene.add(tower);

  const material = (color: number, metalness = 0.08, roughness = 0.55) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const porcelain = material(0xe0d7c7);
  const metal = material(0x363c3d, 0.44, 0.39);
  const ink = material(0x272b2a);
  const dim = material(0x7a8180, 0.25);
  const hot = material(0xee583a, 0.12, 0.31);
  const active = material(0xee583a, 0.12, 0.32);
  const wire = new T.LineBasicMaterial({ color: 0x725b50, transparent: true, opacity: 0.36 });

  const boxCache = new Map<string, T.BoxGeometry>();
  const sphereCache = new Map<number, T.SphereGeometry>();

  function box(root: T.Object3D, size: number[], pos: number[], mat: T.Material) {
    const key = size.join(",");
    const g = boxCache.get(key) ?? new T.BoxGeometry(...(size as [number, number, number]));
    boxCache.set(key, g);
    const obj = new T.Mesh(g, mat);
    obj.position.set(...(pos as [number, number, number]));
    root.add(obj);
    return obj;
  }

  function rod(root: T.Object3D, start: number[], end: number[], radius: number, mat: T.Material) {
    const a = new T.Vector3(...(start as [number, number, number]));
    const b = new T.Vector3(...(end as [number, number, number]));
    const dx = b.clone().sub(a);
    const obj = new T.Mesh(new T.CylinderGeometry(radius, radius, dx.length(), 7), mat);
    obj.position.copy(a).lerp(b, 0.5);
    obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dx.normalize());
    root.add(obj);
  }

  function point(root: T.Object3D, pos: number[], r: number, mat: T.Material) {
    const g = sphereCache.get(r) ?? new T.SphereGeometry(r, 12, 8);
    sphereCache.set(r, g);
    const obj = new T.Mesh(g, mat);
    obj.position.set(...(pos as [number, number, number]));
    root.add(obj);
  }

  const bottom = new T.Group(),
    server = new T.Group(),
    web = new T.Group();
  tower.add(bottom, server, web);

  // --- 03 Research: ネットワーク層（タイル上面 Y = 0.135） ---
  box(bottom, [4.8, 0.13, 3.25], [0, 0, 0], metal);
  box(bottom, [4.72, 0.07, 3.17], [0, 0.1, 0], porcelain);
  // 縦横グリッドを 0.001 ずらして交差部の Z-fighting を防ぎつつ、タイル上面に接地させる
  for (let i = 0; i < 14; i++) box(bottom, [0.008, 0.008, 2.95], [(i - 6.5) * 0.32, 0.139, 0], dim);
  for (let i = 0; i < 9; i++) box(bottom, [4.4, 0.008, 0.008], [0, 0.14, (i - 4) * 0.33], dim);
  const nodes = [
    [-1.9, -1], [-0.62, -1.06], [0.52, -0.82], [1.81, -1.01],
    [-1.57, 0.32], [-0.5, 0.23], [0.62, 0.63], [1.83, 0.52],
    [-1.32, 1.12], [0.28, 1.26], [1.64, 1.26],
  ];
  const p = ([x, z]: number[]) => [x, 0.23, z];
  const links = [
    [0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 6], [3, 7],
    [4, 5], [5, 6], [6, 7], [4, 8], [5, 8], [5, 9], [6, 9],
    [7, 10], [9, 10], [8, 9],
  ];
  links.forEach(([a, b], i) =>
    rod(bottom, p(nodes[a]), p(nodes[b]), i === 4 || i === 8 || i === 13 ? 0.033 : 0.018, i === 4 || i === 8 || i === 13 ? active : metal),
  );
  nodes.forEach((n, i) => point(bottom, p(n), i === 5 ? 0.125 : 0.084, i === 5 ? active : i % 3 === 1 ? porcelain : ink));

  // --- 02 Operate: サーバーラック層（上段ラック上面 Y = 0.35） ---
  for (let rack = 0; rack < 2; rack++) {
    const h = rack * 0.24;
    box(server, [4.12, 0.22, 2.72], [0, h, 0], metal);
    box(server, [4.1, 0.15, 0.035], [0, h, 1.37], rack ? porcelain : ink);
    box(server, [0.68, 0.065, 0.026], [-1.52, h, 1.4], rack ? metal : dim);
    for (let i = 0; i < 19; i++) box(server, [0.037, 0.098, 0.035], [-0.75 + i * 0.093, h, 1.4], rack ? metal : dim);
    for (let i = 0; i < 4; i++) box(server, [0.029, 0.03, 0.03], [1.35 + i * 0.13, h, 1.4], i === 0 ? active : dim);
    for (let i = 0; i < 11; i++) box(server, [0.04, 0.1, 0.09], [2.073, h, -1 + i * 0.2], dim);
  }
  // 天板下面を 0.35（上段ラック上面）に、ヒートシンク・CPU 群を天板上面（0.38）に密着させる
  box(server, [4, 0.03, 2.66], [0, 0.365, 0], porcelain);
  for (let i = 0; i < 12; i++) box(server, [0.1, 0.03, 1.15], [-1.63 + i * 0.132, 0.395, -0.42], metal);
  box(server, [1.35, 0.065, 1.08], [0.83, 0.405, 0.12], ink);
  for (let i = 0; i < 8; i++)
    for (const side of [-1, 1]) box(server, [0.04, 0.014, 0.155], [0.33 + i * 0.143, 0.4445, 0.12 + side * 0.49], dim);
  box(server, [0.74, 0.022, 0.51], [0.83, 0.4485, 0.12], metal);
  box(server, [0.1, 0.02, 0.1], [0.83, 0.4695, 0.12], active);

  // --- 01 Build: アプリ画面層（チャート背景上面 Y = 0.141） ---
  box(web, [4.65, 0.14, 3.02], [0, 0, 0], metal);
  box(web, [4.57, 0.045, 2.94], [0, 0.092, 0], porcelain);
  box(web, [4.54, 0.02, 0.38], [0, 0.125, -1.26], ink);
  box(web, [0.9, 0.018, 2.49], [-1.8, 0.126, 0.19], ink);
  [0, 1, 2].forEach((i) => point(web, [-2 + i * 0.15, 0.157, -1.25], 0.046, i === 0 ? active : porcelain));
  for (let i = 0; i < 5; i++) box(web, [0.48 - i * 0.047, 0.017, 0.053], [-1.82, 0.154, -0.73 + i * 0.27], dim);
  box(web, [1.1, 0.025, 0.104], [-0.54, 0.14, -0.78], ink);
  box(web, [0.64, 0.018, 0.047], [-0.74, 0.143, -0.59], dim);
  box(web, [0.58, 0.028, 0.25], [1.64, 0.146, -0.7], active);
  box(web, [2.98, 0.022, 1.56], [0.61, 0.13, 0.51], metal);
  for (let i = 0; i < 10; i++) box(web, [0.008, 0.008, 1.38], [-0.72 + i * 0.295, 0.145, 0.51], dim);
  for (let i = 0; i < 5; i++) box(web, [2.75, 0.008, 0.008], [0.61, 0.146, -0.12 + i * 0.31], dim);
  const plot = [[-0.72, 0.93], [-0.25, 0.59], [0.13, 0.68], [0.57, 0.27], [0.98, 0.38], [1.46, -0.09], [1.98, 0.03]];
  plot.slice(1).forEach(([x, z], i) => rod(web, [plot[i][0], 0.173, plot[i][1]], [x, 0.173, z], 0.027, active));
  plot.forEach(([x, z]) => point(web, [x, 0.177, z], 0.045, porcelain));

  // 3 層すべての外周角（最大幅 ±2.40×±1.625 の外側）を束ねる補助線。筐体貫通と上端突き抜けを避ける
  for (const [x, z] of [[-2.44, -1.66], [2.44, -1.66], [-2.44, 1.66], [2.44, 1.66]]) {
    const guide = new T.Line(
      new T.BufferGeometry().setFromPoints([
        new T.Vector3(x, -PIVOT_Y, z),
        new T.Vector3(x, 3.25 - PIVOT_Y, z),
      ]),
      wire,
    );
    tower.add(guide);
  }

  const signalMat = new T.MeshBasicMaterial({ color: 0xff5d34, transparent: true, depthWrite: false });
  const signal = new T.Mesh(new T.SphereGeometry(0.105, 12, 8), signalMat);
  signal.visible = false;
  tower.add(signal);

  const ground = document.createElement("canvas");
  ground.width = ground.height = 128;
  const ctx = ground.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, "rgba(22,18,13,.36)");
    grad.addColorStop(1, "rgba(22,18,13,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const texture = new T.CanvasTexture(ground);
  const shadowMat = new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const shadow = new T.Mesh(new T.PlaneGeometry(7.4, 5.9), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.18;
  scene.add(shadow);

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    stopped = false,
    visible = true,
    playing = true,
    phaseStart = performance.now(),
    frozenAt = phaseStart,
    px = 0,
    py = 0,
    targetX = 0,
    targetY = 0;
  let chapter: AtlasChapter = null;

  const settle = (a: number, b: number) => (Math.abs(a - b) < 0.002 ? b : a + (b - a) * 0.14);

  function render(now: number) {
    frame = 0;
    if (stopped || !visible) return;
    const elapsed = Math.max(0, (playing ? now : frozenAt) - phaseStart);
    const t = motion.matches ? 1 : T.MathUtils.clamp(elapsed / ASSEMBLE_MS, 0, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    px = motion.matches ? 0 : settle(px, targetX);
    py = motion.matches ? 0 : settle(py, targetY);

    // 組み立て完了後も再生中は穏やかに揺らいで動きを維持し、停止でピタッと止まる
    const idleMs = Math.max(0, elapsed - ASSEMBLE_MS);
    const idleSway = motion.matches || t < 1 ? 0 : Math.sin(idleMs * 0.00075) * 0.055;
    tower.rotation.set(py * 0.19, (1 - ease) * -0.8 + px * 0.46 + idleSway, 0);

    const phases = [
      // 畳まれた非接触状態（startY）から上層順に展開し、全時刻で層同士の重なりを防ぐ
      [bottom, 0, -0.55, 0.16, "research"],
      [server, 1.52, 0.65, 0.08, "operate"],
      [web, 3.19, 2.2, 0, "works"],
    ] as const;
    let moving = false;
    for (const [i, [group, h, startY, delay, name]] of phases.entries()) {
      const local = 1 - Math.pow(1 - T.MathUtils.clamp((t - delay) / 0.68, 0, 1), 3);
      const targetYPos = startY + (h - startY) * local - PIVOT_Y + (chapter === name ? 0.16 : 0);
      group.position.y = t < 1 ? targetYPos : motion.matches ? targetYPos : settle(group.position.y, targetYPos);
      group.position.x = (1 - local) * (i % 2 === 0 ? -0.32 : 0.34);
      group.rotation.y = (1 - local) * (i % 2 === 0 ? 0.3 : -0.45);
      moving ||= group.position.y !== targetYPos;
    }

    // 組み立て終盤の信号パルスに加え、アイドリング中も一定周期で信号を走らせる
    const assemblePulse = T.MathUtils.clamp((t - 0.64) / 0.35, 0, 1);
    const idleCyclePos = idleMs > 0 ? idleMs % IDLE_PULSE_CYCLE_MS : IDLE_PULSE_DURATION_MS;
    const idlePulse = idleCyclePos < IDLE_PULSE_DURATION_MS ? idleCyclePos / IDLE_PULSE_DURATION_MS : 0;
    const pulse = motion.matches ? 0 : t < 1 ? assemblePulse : idlePulse;

    signal.visible = pulse > 0 && pulse < 1;
    signal.position.set(
      1.76 + 0.58 * Math.sin(pulse * Math.PI),
      0.15 - PIVOT_Y + pulse * 3.1,
      1.11 + 0.24 * Math.sin(pulse * Math.PI),
    );
    signalMat.opacity = Math.sin(Math.PI * pulse);
    signal.scale.setScalar(0.65 + Math.sin(Math.PI * pulse) * 0.65);
    active.emissive.setHex(0xf54c28);
    active.emissiveIntensity = (chapter ? 0.28 : 0.09) + 0.48 * Math.sin(Math.PI * pulse);

    renderer.render(scene, camera);
    if (
      (playing && !motion.matches) ||
      moving ||
      (px !== targetX && !motion.matches) ||
      (py !== targetY && !motion.matches)
    ) {
      schedule();
    }
  }

  function schedule() {
    if (!stopped && visible && !frame) frame = requestAnimationFrame(render);
  }

  const resize = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, w < 550 ? 1.45 : 1.7));
    renderer.setSize(w, h, false);
    const aspect = w / h,
      half = Math.max(3.45, 4.05 / aspect);
    Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half, bottom: -half });
    camera.updateProjectionMatrix();
    schedule();
  };

  function preference() {
    targetX = targetY = 0;
    phaseStart = -Infinity;
    schedule();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  motion.addEventListener("change", preference);
  resize();
  // 初回フレームを同期描画し、canvas 表示直後の 1 フレーム目で各層が原点に重ならないようにする
  render(phaseStart);

  // Swap colors, not model content or node topology, with the site theme.
  return {
    setTheme(dark: boolean) {
      porcelain.color.setHex(dark ? 0xb8b5a7 : 0xe0d7c7);
      ink.color.setHex(dark ? 0x3c403e : 0x272b2a);
      metal.color.setHex(dark ? 0x505a5b : 0x363c3d);
      hot.color.setHex(dark ? 0xff8267 : 0xe34a2d);
      active.color.copy(hot.color);
      wire.color.setHex(dark ? 0xc4ad93 : 0x725b50);
      shadowMat.opacity = dark ? 0.55 : 1;
      schedule();
    },
    setChapter(value: AtlasChapter) {
      chapter = value;
      schedule();
    },
    setActive(value: boolean) {
      visible = value;
      if (value) schedule();
    },
    setPlaying(value: boolean) {
      if (value === playing) return;
      const now = performance.now();
      if (value) phaseStart += now - frozenAt;
      else frozenAt = now;
      playing = value;
      schedule();
    },
    replay() {
      if (!motion.matches) {
        playing = true;
        phaseStart = performance.now();
        schedule();
      }
    },
    rotate(deltaX: number, deltaY: number) {
      if (motion.matches) return;
      targetX = T.MathUtils.clamp(targetX + deltaX / 90, -2.1, 2.1);
      targetY = T.MathUtils.clamp(targetY + deltaY / 140, -0.95, 0.95);
      schedule();
    },
    reset() {
      targetX = targetY = 0;
      schedule();
    },
    dispose() {
      stopped = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      motion.removeEventListener("change", preference);
      const geometries = new Set<T.BufferGeometry>();
      const materials = new Set<T.Material>();
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh || obj instanceof T.Line) {
          geometries.add(obj.geometry);
          const list = Array.isArray(obj.material) ? obj.material : [obj.material];
          list.forEach((m) => materials.add(m));
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      hot.dispose();
      texture.dispose();
      renderer.dispose();
    },
  };
}
