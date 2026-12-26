"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Slow at both ends, for camera moves tied to the scrollbar. */
export const glide = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };

const STILL = "(prefers-reduced-motion: reduce)";
const watchMotion = (changed: () => void) => {
  const query = window.matchMedia(STILL);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
/** False on the server and when the visitor has asked for less motion. */
export const useMotion = () => useSyncExternalStore(watchMotion, () => !window.matchMedia(STILL).matches, () => false);

/**
 * Drives a sticky scene: calls `draw` with how many screens the visitor has
 * scrolled into it. The value trails the wheel slightly so moves stay smooth.
 * Without motion it is called with 0, on load and on resize.
 */
export function useZoom<T extends HTMLElement>(motion: boolean, draw: (p: number, root: T) => void) {
  const ref = useRef<T>(null);
  const latest = useRef(draw);
  useEffect(() => { latest.current = draw; });

  useEffect(() => {
    const root = ref.current!;
    if (!motion) {
      const once = () => latest.current(0, root);
      once();
      window.addEventListener("resize", once);
      return () => window.removeEventListener("resize", once);
    }
    let raf = 0, shown = NaN, last = 0;
    const wake = () => { raf ||= requestAnimationFrame(frame); };
    function frame(now: number) {
      raf = 0;
      const screen = (root.firstElementChild as HTMLElement).clientHeight || 1;
      const max = Math.max(0, root.clientHeight / screen - 1);
      const goal = Math.min(max, Math.max(0, -root.getBoundingClientRect().top / screen));
      const dt = Math.min(64, now - (last || now));
      last = now;
      const gap = goal - shown;
      const settled = !(Math.abs(gap) > 0.0008) || Math.abs(gap) > 2;
      shown = settled ? goal : shown + gap * (1 - Math.exp(-dt / 80));
      latest.current(shown, root);
      if (settled) last = 0; else wake();
    }
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [motion]);
  return ref;
}

// Camera over a drawing
export interface Rect { x: number; y: number; w: number; h: number }
export interface Shot { s: number; x: number; y: number }

/** The camera position that puts `art` inside `area`; `cover` fills it edge to edge. */
export function shot(art: Rect, area: Rect, cover = false): Shot {
  const s = (cover ? Math.max : Math.min)(area.w / art.w, area.h / art.h);
  return { s, x: area.x + area.w / 2 - (art.x + art.w / 2) * s, y: area.y + area.h / 2 - (art.y + art.h / 2) * s };
}

/** A straight fly-in from one shot to another at a steady rate of zoom. */
export function between(a: Shot, b: Shot, t: number): Shot {
  const s = a.s * (b.s / a.s) ** t;
  const u = (s - a.s) / (b.s - a.s || 1);
  return { s, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
}
