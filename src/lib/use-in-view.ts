import { useEffect, type RefObject } from "react";

/** 要素が初めて画面に入ったときに一度だけ呼ぶ */
export function useFirstView(ref: RefObject<Element | null>, onEnter: () => void, threshold = 0.4) {
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        onEnter();
      },
      { threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, onEnter, threshold]);
}
