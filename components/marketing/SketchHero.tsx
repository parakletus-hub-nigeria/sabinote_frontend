"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Reenie_Beanie } from "next/font/google";
import line from "./sketch/teacher-line.webp";
import shade from "./sketch/teacher-shade.webp";
import { between, clamp01, glide, shot, useMotion, useZoom, type Rect } from "./useZoom";

export const biro = Reenie_Beanie({ weight: "400", subsets: ["latin"] });

/** Where the ink layers sit on a 1600 × 900 sheet, and the page the camera flies into. */
const ART: Rect = { x: 1044, y: 38, w: line.width / 1.5, h: line.height / 1.5 };
const PAGE: Rect = { x: 1192, y: 806, w: 178, h: 92 };
const TRAVEL = 1.35; // screens from the whole drawing to inside it
const HOLD = 0.9; // screens each step stays up

/** Ruled paper under the ink, and the writing that has to stay sharp close up. */
const PAPER = (
  <>
    <defs>
      <pattern id="ln-rules" width="60" height="44" patternUnits="userSpaceOnUse">
        <path d="M0 43.5H60" stroke="#cfd4f2" strokeWidth="1.1" />
      </pattern>
    </defs>
    <rect x="-4000" y="-4000" width="9600" height="9600" fill="url(#ln-rules)" />
    <path d="M1180 794L1262 806L1384 722L1520 736L1571 736V900H1140Z" fill="#fdfcff" />
    <path d="M1178 836H1381M1168 858H1380M1160 880H1379" stroke="#cfd4f2" strokeWidth="0.9" />
    <g className={biro.className} fill="#2546c8">
      <text x="1206" y="834" fontSize="27">Simple interest</text>
      <text x="1206" y="857" fontSize="19">JSS 2, week 5</text>
    </g>
  </>
);

/**
 * A ballpoint drawing of a teacher you fall into. The headline is on the same
 * paper; scrolling flies the camera into the notebook until the page fills the
 * screen, and `inside` takes over. Without motion or JavaScript everything is
 * simply on the page, one part under the other.
 */
export default function SketchHero({ steps, inside, children }: { steps: number; inside: (step: number) => ReactNode; children: ReactNode }) {
  const motion = useMotion();
  const camera = useRef<SVGGElement>(null);
  const ink = useRef<HTMLDivElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(steps - 1);

  const root = useZoom<HTMLElement>(motion, (p, el) => {
    const W = wall.current!.clientWidth, H = wall.current!.clientHeight;
    const nav = document.querySelector<HTMLElement>("[data-ln-nav]");
    const top = nav?.offsetHeight ?? 76;
    const text = front.current!.firstElementChild!.getBoundingClientRect().height;
    const room: Rect = W < 820 || W / H < 1.05
      ? { x: 0, y: top + text + 30, w: W, h: Math.max(H * 0.2, H - top - text - 30) }
      : { x: W * 0.36, y: top + 6, w: W * 0.64, h: H - top - 6 };
    const far = shot(ART, room);
    far.x = W - (ART.x + ART.w) * far.s; // hard against the right
    far.y = H - (ART.y + ART.h) * far.s + 2; // and standing on the bottom edge
    const near = shot(PAGE, { x: 0, y: 0, w: W, h: H }, true);

    const raw = p / TRAVEL;
    const now = between(far, near, glide(raw));
    camera.current!.setAttribute("transform", `translate(${now.x.toFixed(2)} ${now.y.toFixed(2)}) scale(${now.s.toFixed(4)})`);
    ink.current!.style.transform = `translate(${now.x + ART.x * now.s}px, ${now.y + ART.y * now.s}px) scale(${now.s})`;
    wall.current!.dataset.ready = "";
    front.current!.style.opacity = String(1 - clamp01(raw / 0.3));
    front.current!.toggleAttribute("inert", raw > 0.4);
    el.style.setProperty("--in", String(clamp01((raw - 0.86) / 0.13)));
    nav?.toggleAttribute("data-away", raw > 0.55 && el.getBoundingClientRect().bottom > H * 0.4);
    if (motion) setStep(Math.min(steps - 1, Math.max(0, Math.floor((p - TRAVEL - 0.1) / HOLD))));
  });

  return (
    <section ref={root} className="ln-hero" data-live={motion ? "" : undefined} style={{ "--screens": 1 + TRAVEL + 0.2 + steps * HOLD } as CSSProperties}>
      <div className="ln-view">
        <div ref={wall} className="ln-wall">
          <svg aria-hidden="true"><g ref={camera}>{PAPER}</g></svg>
          <div ref={ink} className="ln-ink" style={{ width: ART.w, height: ART.h }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- exported at its final size */}
            {[line.src, shade.src].map((src) => <img key={src} src={src} alt="" fetchPriority="high" />)}
          </div>
          <div ref={front} className="ln-front"><div>{children}</div></div>
        </div>
        <div className="ln-inside">{inside(motion ? step : steps - 1)}</div>
      </div>
    </section>
  );
}
