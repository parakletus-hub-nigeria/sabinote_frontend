"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Schoolbell } from "next/font/google";
import { BOARDS, LESSONS, createBoard, sketch, type Area, type LessonName } from "./chalk";

export const hand = Schoolbell({ weight: "400", subsets: ["latin"] });

/** Every claim on this page is true of the product: see /generate, /notes/[id] and /wallet. */
const STOPS = [
  { id: "week", title: "You pick the week.", text: "Choose your state, class, subject and term. The topic comes from the scheme of work, so there is nothing to copy out." },
  { id: "plan", title: "It drafts the plan first.", text: "Objectives, materials, and each step of the lesson: what you do and what your students do. Correct it before you go on." },
  { id: "note", title: "Then the full note.", text: "Each sub-topic explained, with worked examples and a summary to put on the board." },
  { id: "print", title: "Edit it, then print it.", text: "The questions come with their answers. Change any part of the note, then download it as a PDF or a Word file." },
];
const ORDER = ["day", ...STOPS.map((s) => s.id)];

// Timeline, in screens of scroll.
const START = 0.25, CHANGE = 1, HOLD = 0.7, LAP = CHANGE + HOLD;
const SCREENS = 1 + START + STOPS.length * LAP;
const arrived = (i: number) => START + (i - 1) * LAP + CHANGE + HOLD * 0.8;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** One board, one day: every lesson is drawn as the visitor scrolls, then rubbed out for the next. */
export default function Chalkboard({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const rootEl = root.current!, viewEl = view.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const board = createBoard(canvas.current!), font = hand.style.fontFamily;
    let raf = 0, alive = true, ready = false, shown = NaN, last = 0, H = 1, size = "", opened = 0;
    let areas: Area[] = [];

    const measure = () => {
      const W = viewEl.clientWidth;
      H = viewEl.clientHeight;
      const top = document.querySelector<HTMLElement>("[data-ln-nav]")?.offsetHeight ?? 64;
      const narrow = W < 820 || W / H < 1.05;
      areas = words.current.map((el, i) => {
        const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = el!;
        if (narrow) return i ? { x: 14, y: top + 12, w: W - 28, h: y - top - 26 } : { x: 14, y: y + h + 12, w: W - 28, h: H - y - h - 22 };
        const mirrored = x > W / 3;
        const from = mirrored ? 0 : x + w, to = mirrored ? x : W;
        return { x: from + W * 0.03, y: top + 22, w: to - from - W * 0.06, h: H - top - 44 };
      });
      board.layout(W, H);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive || !ready) return;
      let goal = Math.min(SCREENS - 1, Math.max(0, -rootEl.getBoundingClientRect().top / H));
      if (still.matches) goal = goal < START ? 0 : arrived(Math.min(STOPS.length, Math.floor((goal - START) / LAP) + 1));
      const dt = Math.min(64, now - (last || now));
      last = now;
      const gap = goal - shown;
      const settled = still.matches || !(Math.abs(gap) > 0.0006) || Math.abs(gap) > 2;
      shown = settled ? goal : shown + gap * (1 - Math.exp(-dt / 85));

      const lap = Math.max(0, Math.min(STOPS.length - 1, Math.floor((shown - START) / LAP)));
      const into = shown - START - lap * LAP;
      const rub = clamp((into - 0.04) / 0.42);
      // The first board is drawn on opening, by the clock; the rest by the scrollbar
      opened ||= now;
      const opening = still.matches || shown > START ? 1 : clamp((now - opened) / 2600);
      const before = lap === 0 ? opening : 1, after = clamp((into - 0.4) / (CHANGE + HOLD * 0.5 - 0.4));
      board.draw(
        () => { if (rub < 1) sketch(board.layer, BOARDS[ORDER[lap]], areas[lap], before, font); },
        areas[lap], rub,
        () => sketch(board.layer, BOARDS[ORDER[lap + 1]], areas[lap + 1], after, font),
      );

      words.current.forEach((el, i) => {
        if (!el) return;
        const start = START + (i - 1) * LAP + 0.46, leave = START + i * LAP + 0.03;
        const inn = !i ? 1 : still.matches ? Number(shown >= start) : clamp((shown - start) / 0.2);
        const out = i === STOPS.length ? 0 : still.matches ? Number(shown > leave) : clamp((shown - leave) / 0.16);
        const seen = inn * (1 - out);
        el.style.opacity = seen.toFixed(3);
        el.style.visibility = seen > 0.01 ? "visible" : "hidden";
      });
      if (!settled || opening < 1) wake(); else last = 0;
    };
    const wake = () => { raf ||= requestAnimationFrame(frame); };
    const watch = new ResizeObserver(() => {
      const next = `${viewEl.clientWidth}x${viewEl.clientHeight}`;
      if (!ready || next === size) return;
      size = next;
      measure();
      wake();
    });
    document.fonts.load(`40px ${font}`).catch(() => undefined).then(() => {
      if (!alive) return;
      ready = true;
      size = `${viewEl.clientWidth}x${viewEl.clientHeight}`;
      measure();
      rootEl.dataset.ready = "";
      wake();
    });
    watch.observe(viewEl);
    window.addEventListener("scroll", wake, { passive: true });
    still.addEventListener("change", wake);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      watch.disconnect();
      window.removeEventListener("scroll", wake);
      still.removeEventListener("change", wake);
    };
  }, []);

  return (
    <section ref={root} className="cb" style={{ "--screens": SCREENS } as CSSProperties}>
      <div ref={view} className="cb-view">
        <canvas ref={canvas} aria-hidden="true" />
        <div ref={(el) => { words.current[0] = el; }} className="cb-words cb-first">{children}</div>
        {STOPS.map((s, i) => (
          <div key={s.id} ref={(el) => { words.current[i + 1] = el; }} className="cb-words"><h2>{s.title}</h2><p>{s.text}</p></div>
        ))}
      </div>
    </section>
  );
}

const MONDAY: [LessonName, string][] = [["volcano", "Geography"], ["triangle", "Mathematics"], ["flower", "Basic Science"], ["drum", "Music"]];

/** The last board on the page: pick a subject and it is drawn. */
export function Monday({ children }: { children: ReactNode }) {
  const [pick, setPick] = useState<LessonName>("volcano");
  const canvas = useRef<HTMLCanvasElement>(null);
  const teach = useRef<(name: LessonName) => void>(() => {});

  useEffect(() => {
    const el = canvas.current!, box = el.parentElement!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const board = createBoard(el, true), font = hand.style.fontFamily;
    let raf = 0, alive = true, seen = false, now = "volcano" as LessonName, before: LessonName | null = null, began = 0;
    let area: Area = { x: 0, y: 0, w: 1, h: 1 };
    const measure = () => {
      const w = box.clientWidth, h = box.clientHeight;
      area = { x: w * 0.03, y: h * 0.03, w: w * 0.94, h: h * 0.94 };
      board.layout(w, h);
    };
    const frame = (time: number) => {
      raf = 0;
      if (!alive) return;
      began ||= time;
      const t = still.matches ? 9999 : time - began, rub = before ? clamp(t / 620) : 0, after = clamp((t - (before ? 520 : 0)) / 1700);
      board.draw(() => { if (before && rub < 1) sketch(board.layer, LESSONS[before], area, 1, font); }, area, rub, () => sketch(board.layer, LESSONS[now], area, after, font));
      if (after < 1) wake();
    };
    const wake = () => { raf ||= requestAnimationFrame(frame); };
    teach.current = (name) => { if (name === now) return; before = now; now = name; began = 0; if (seen) wake(); };
    const watch = new ResizeObserver(() => { measure(); if (seen) wake(); });
    watch.observe(box);
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      document.fonts.load(`40px ${font}`).catch(() => undefined).then(() => { seen = true; if (alive) wake(); });
    }, { threshold: 0.35 });
    near.observe(box);
    return () => { alive = false; cancelAnimationFrame(raf); watch.disconnect(); near.disconnect(); };
  }, []);

  return (
    <section className="cb-monday">
      <div>
        <h2 id="cb-monday">What are you teaching on Monday?</h2>
        <div className={`cb-picks ${hand.className}`} role="group" aria-labelledby="cb-monday">
          {MONDAY.map(([name, label]) => <button key={name} type="button" aria-pressed={pick === name} onClick={() => { setPick(name); teach.current(name); }}>{label}</button>)}
        </div>
        {children}
      </div>
      <div className="cb-lesson"><canvas ref={canvas} role="img" aria-label={`A chalk drawing for a ${MONDAY.find(([n]) => n === pick)![1]} lesson`} /></div>
    </section>
  );
}
