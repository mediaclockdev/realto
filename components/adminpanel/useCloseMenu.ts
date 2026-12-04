import { useEffect } from "react";

// Closes an open row menu on Escape or a click outside it.
// Put data-menu on the element that wraps both the ⋮ button and its menu.
export function useCloseMenu(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest("[data-menu]")) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    // the menu is fixed to the viewport, so close it rather than let it drift on scroll/resize
    const onMove = (e: Event) => {
      if (!(e.target instanceof Element && e.target.closest("[data-menu]"))) close();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", close);
    };
  }, [open, close]);
}

// Ref for a row menu: pins it next to its ⋮ button with position: fixed, so the
// table's overflow wrapper can't clip it. Opens upward when there's no room below.
export function placeMenu(el: HTMLElement | null) {
  const btn = el?.parentElement?.querySelector("button");
  if (!el || !btn) return;
  const r = btn.getBoundingClientRect();
  const up = r.bottom + el.offsetHeight + 8 > window.innerHeight;
  Object.assign(el.style, {
    position: "fixed",
    right: `${window.innerWidth - r.right}px`,
    top: up ? `${r.top - el.offsetHeight - 4}px` : `${r.bottom + 4}px`,
  });
}
