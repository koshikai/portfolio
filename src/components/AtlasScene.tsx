import { useEffect, useRef, useState, type ReactNode } from "react";
import type { mountAtlasScene } from "@/lib/atlas-scene";
import "@/styles/atlas-scene.css";

type Scene = ReturnType<typeof mountAtlasScene>;
export type AtlasChapter = Parameters<Scene["setChapter"]>[0];

export function AtlasScene({ fallback, chapter }: { fallback: ReactNode; chapter: AtlasChapter }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const region = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const node = canvas.current;
    const target = region.current;
    if (!node || !target) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let intersecting = typeof window.IntersectionObserver !== "function";
    let disposed = false;
    let loading = false;
    let failed = false;

    function clear() {
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    }

    function updateTheme() {
      scene.current?.setTheme(document.documentElement.classList.contains("dark"));
    }

    async function sync() {
      if (disposed) return;
      if (motion.matches || failed) {
        if (scene.current) clear();
        return;
      }
      const active = intersecting && !document.hidden;
      scene.current?.setActive(active);
      if (import.meta.env.SSR) return;
      if (!active || scene.current || loading || !node) return;
      loading = true;
      try {
        const { mountAtlasScene: mount } = await import("@/lib/atlas-scene");
        if (disposed || motion.matches || failed || !intersecting || document.hidden) return;
        scene.current = mount(node);
        updateTheme();
        setReady(true);
      } catch {
        failed = true;
        clear();
      } finally {
        loading = false;
      }
    }

    function contextLost(event: Event) {
      event.preventDefault();
      failed = true;
      clear();
    }

    const visibility = typeof window.IntersectionObserver === "function" ? new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      void sync();
    }) : null;
    visibility?.observe(target);
    const theme = new MutationObserver(updateTheme);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    node.addEventListener("webglcontextlost", contextLost);
    void sync();
    return () => {
      disposed = true;
      visibility?.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      node.removeEventListener("webglcontextlost", contextLost);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    scene.current?.setPlaying(playing);
    scene.current?.setChapter(chapter);
  }, [ready, playing, chapter]);

  function turn(dx: number, dy: number) {
    scene.current?.setPlaying(false);
    setPlaying(false);
    scene.current?.rotate(dx, dy);
  }

  return (
    <div className="atlas-scene" ref={region} data-ready={ready}>
      <div className="atlas-scene__frame">
        <div className="atlas-scene__fallback">{fallback}</div>
        <canvas
          ref={canvas}
          className="atlas-scene__canvas"
          tabIndex={ready ? 0 : -1}
          aria-hidden={!ready}
          aria-label="3D分解図。矢印キーで回転、Homeキーで初期位置に戻す"
          onPointerDown={(event) => {
            if (!ready || event.button !== 0 || drag.current) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          }}
          onPointerMove={(event) => {
            const point = drag.current;
            if (!point || point.id !== event.pointerId) return;
            const { clientX: x, clientY: y } = event;
            turn(x - point.x, y - point.y);
            drag.current = { id: event.pointerId, x, y };
          }}
          onPointerUp={(event) => {
            if (drag.current?.id === event.pointerId) drag.current = null;
          }}
          onLostPointerCapture={(event) => {
            if (drag.current?.id === event.pointerId) drag.current = null;
          }}
          onKeyDown={(event) => {
            switch (event.key) {
              case "ArrowLeft": turn(-30, 0); break;
              case "ArrowRight": turn(30, 0); break;
              case "ArrowUp": turn(0, -30); break;
              case "ArrowDown": turn(0, 30); break;
              case "Home": scene.current?.reset(); break;
              default: return;
            }
            event.preventDefault();
          }}
        />
      </div>
      <div className="atlas-scene__controls">
        {ready && (
          <>
            <span className="atlas-scene__hint">ドラッグ・矢印キーで回転</span>
            <button
              type="button"
              onClick={() => {
                const next = !playing;
                setPlaying(next);
                setAnnouncement(next ? "3D 分解図の動きを再開しました" : "3D 分解図の動きを停止しました");
              }}
            >
              {playing ? "停止" : "再生"}
            </button>
            <button
              type="button"
              onClick={() => {
                scene.current?.replay();
                setPlaying(true);
                setAnnouncement("3D 分解図の組み立てを再演しました");
              }}
            >
              組み立てを再演
            </button>
            <button
              type="button"
              onClick={() => {
                scene.current?.reset();
                setAnnouncement("3D 分解図の視点を初期位置に戻しました");
              }}
            >
              視点を戻す
            </button>
            <span className="rdx-sr" aria-live="polite">
              {announcement}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
