import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";

/**
 * クライアント側でページを移ったら、新しいページの h1（なければ main）へフォーカスを移す。
 * フォーカスがヘッダーのリンクに残ったり body に落ちたりすると、
 * 読み上げソフトではページが変わったことがわからないため。
 * ハッシュ付きの遷移では、その要素へ移す。最初の表示では何もしない。
 */
export function useRouteFocus() {
  const router = useRouter();

  useEffect(() => {
    return router.subscribe("onResolved", (event) => {
      if (!event.fromLocation || !event.hrefChanged) return;
      if (!event.pathChanged && !event.hashChanged) return;

      requestAnimationFrame(() => {
        const hash = event.toLocation.hash;
        const target =
          (hash && document.getElementById(decodeURIComponent(hash))) ||
          (event.pathChanged &&
            (document.querySelector<HTMLElement>("#main-content h1") ??
              document.getElementById("main-content")));
        if (!target) return;
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.setAttribute("data-route-focus", "");
        target.focus({ preventScroll: true });
      });
    });
  }, [router]);
}
