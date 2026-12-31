/**
 * Coloured chalk on a blackboard. A picture is a list of strokes, shading and handwriting in a square
 * 100 units across; it can be drawn up to any point, as if the teacher had stopped there.
 */
type Pen = CanvasRenderingContext2D;
export interface Area { x: number; y: number; w: number; h: number }
type Mark =
  | { kind: "line"; d: string; c: string; w: number }
  | { kind: "shade"; d: string; c: string; a: number }
  | { kind: "text"; text: string; x: number; y: number; size: number; c: string; at: CanvasTextAlign };

const WHITE = "#f6f2ff", YELLOW = "#ffd94f", PINK = "#ff8db2", BLUE = "#79c6ff", GREEN = "#8ee28a", ORANGE = "#ffa24f";
export const BOARD = "#231d30";

const L = (c: string, d: string, w = 1.1): Mark => ({ kind: "line", d, c, w });
const S = (c: string, d: string, a = 0.6): Mark => ({ kind: "shade", d, c, a });
const T = (c: string, text: string, x: number, y: number, size: number, at: CanvasTextAlign = "left"): Mark => ({ kind: "text", text, x, y, size, c, at });

const petal = (a: number) => {
  const r = (deg: number, far: number) => `${(50 + Math.cos((deg * Math.PI) / 180) * far).toFixed(1)} ${(34 + Math.sin((deg * Math.PI) / 180) * far).toFixed(1)}`;
  return `M${r(a - 14, 8)}C${r(a - 34, 22)} ${r(a - 18, 31)} ${r(a, 30)}C${r(a + 18, 31)} ${r(a + 34, 22)} ${r(a + 14, 8)}`;
};
const PETALS = [-90, -18, 54, 126, 198].map(petal);

/** Subjects a teacher might have on Monday. */
export const LESSONS = {
  flower: [
    L(GREEN, "M50 43C49 60 52 76 49 97", 1.8), L(GREEN, "M50 74C60 60 74 60 82 64C76 76 62 80 50 78", 1.2), S(GREEN, "M50 74C60 60 74 60 82 64C76 76 62 80 50 78Z", 0.5),
    L(GREEN, "M50 86C42 74 28 72 20 76C26 88 40 92 50 90", 1.2), S(GREEN, "M50 86C42 74 28 72 20 76C26 88 40 92 50 90Z", 0.5),
    ...PETALS.flatMap((d) => [S(PINK, d + "Z", 0.66), L(PINK, d, 1.3)]),
    S(YELLOW, "M42 34a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z", 0.95), L(YELLOW, "M42 34a8 8 0 1 0 16 0a8 8 0 1 0 -16 0", 1.3),
    L(WHITE, "M69 12L84 7", 0.8), T(WHITE, "petal", 85, 9, 8), L(WHITE, "M57 33L86 38", 0.8), T(WHITE, "stamen", 77, 47, 8), L(WHITE, "M29 80L14 66", 0.8), T(WHITE, "leaf", 6, 64, 8), L(WHITE, "M51 92L68 92", 0.8), T(WHITE, "stem", 70, 95, 8),
  ],
  triangle: [
    S(BLUE, "M34 62L64 62L64 92L34 92Z", 0.42), S(PINK, "M34 62L12 62L12 40L34 40Z", 0.42), S(YELLOW, "M34 40L64 62L86 32L56 10Z", 0.42),
    L(WHITE, "M34 40V62H64Z", 1.8), L(BLUE, "M34 62V92H64V62", 1.2), L(PINK, "M34 62H12V40H34", 1.2), L(YELLOW, "M34 40L56 10L86 32L64 62", 1.2),
    L(WHITE, "M34 57H39V62", 0.9), T(BLUE, "b²", 49, 81, 13, "center"), T(PINK, "a²", 23, 56, 13, "center"), T(YELLOW, "c²", 60, 41, 13, "center"),
    T(WHITE, "a² + b² = c²", 0, 14, 8.4),
  ],
  volcano: [
    S(ORANGE, "M46 41C44 56 43 74 41 86H59C57 74 56 56 54 41Z", 0.9), S(ORANGE, "M28 86C32 78 68 78 72 86C68 95 32 95 28 86Z", 0.9),
    L(WHITE, "M4 84C22 78 34 56 41 37C46 41 54 41 59 37C66 56 78 78 96 84", 1.8), L(ORANGE, "M46 41C44 56 43 74 41 84M54 41C56 56 57 74 59 84", 1.2),
    L(ORANGE, "M28 86C32 78 68 78 72 86C68 95 32 95 28 86", 1.3), L(YELLOW, "M50 35C49 26 50 20 50 12M46 34C42 26 38 22 34 20M54 34C58 26 62 22 67 21", 1.5),
    L(PINK, "M41 38C38 48 34 58 26 66M59 38C61 44 63 50 68 58", 1.8),
    L(WHITE, "M30 13C24 13 23 5 31 6C33 0 44 0 47 5C52 0 62 1 64 6C72 5 74 13 67 14", 1.1),
    T(WHITE, "magma", 79, 95, 8), L(WHITE, "M70 88L78 92", 0.8), T(WHITE, "lava", 76, 56, 8), L(WHITE, "M68 55L75 54", 0.8), T(WHITE, "ash", 76, 14, 8), T(WHITE, "vent", 14, 47, 8), L(WHITE, "M28 46L46 52", 0.8),
  ],
  drum: [
    S(ORANGE, "M24 28C26 52 40 54 40 62C40 72 28 78 28 90C40 96 60 96 72 90C72 78 60 72 60 62C60 54 74 52 76 28C64 38 36 38 24 28Z", 0.55),
    S(WHITE, "M24 26C24 14 76 14 76 26C76 38 24 38 24 26Z", 0.4), L(WHITE, "M24 26C24 14 76 14 76 26C76 38 24 38 24 26", 1.6),
    L(ORANGE, "M24 28C26 52 40 54 40 62C40 72 28 78 28 90C40 97 60 97 72 90C72 78 60 72 60 62C60 54 74 52 76 28", 1.6),
    L(YELLOW, "M27 32L41 60M36 35L44 61M46 36L48 62M56 36L53 62M65 34L56 61M73 32L59 60M41 65L31 90M46 66L40 93M50 66V94M54 66L60 93M59 65L69 90", 1),
    L(PINK, "M39 62C44 66 56 66 61 62", 2.4), L(WHITE, "M84 8C74 8 68 14 62 22M84 8C88 9 87 14 82 13", 1.8),
    T(BLUE, "gan", 4, 20, 10), T(PINK, "gan", 8, 50, 10), T(GREEN, "dùn", 80, 48, 10), T(YELLOW, "dùn", 78, 76, 10),
  ],
} satisfies Record<string, Mark[]>;
export type LessonName = keyof typeof LESSONS;

const inside = (marks: Mark[], x: number, y: number, k: number): (Mark & { m: [number, number, number] })[] => marks.map((mark) => ({ ...mark, m: [x, y, k] }));

const drop = (x: number, y: number) => `M${x} ${y}C${x - 2} ${y + 3} ${x - 2} ${y + 5} ${x} ${y + 5}C${x + 2} ${y + 5} ${x + 2} ${y + 3} ${x} ${y}`;
const CLOUD = "M50 26C41 27 39 15 49 14C51 5 64 4 68 10C74 4 87 7 87 15C95 16 94 27 86 26Z";
const SUN = "M8 16a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z";
const SEA = "M0 78C5 75 9 80 14 78S24 76 28 78S38 80 43 78L48 97H0Z";

/** The scenes of the page. The board is 100 units square in each. */
export const BOARDS = {
  /** A board at the end of a busy day. */
  day: [...inside(LESSONS.volcano, 0, 0, 0.5), ...inside(LESSONS.triangle, 53, 1, 0.47), ...inside(LESSONS.drum, 3, 54, 0.45), ...inside(LESSONS.flower, 54, 52, 0.47)],
  /** The scheme of work, with one week ringed. */
  week: [
    T(YELLOW, "SS 1 Geography", 50, 10, 11, "center"), L(YELLOW, "M12 15C36 13 64 16 88 14", 1.2),
    ...([["The solar system", 28], ["Latitude and longitude", 39.4], ["Rocks", 50.8], ["Mountains", 62.2], ["The water cycle", 80], ["Rivers", 97]] as const).flatMap(([topic, y], i) => [
      T(i === 4 ? WHITE : "#c3bad6", String(i + 1), 11, y, i === 4 ? 11 : 8.4, "center"), T(i === 4 ? WHITE : "#c3bad6", topic, 20, y, i === 4 ? 11 : 8.4),
    ]),
    L(PINK, "M84 71.5C60 67 14 68 4 75C-3 83 30 88 58 87C88 86 104 80 92 74C82 69 60 69 48 71", 1.7),
  ],
  /** The demonstration in step one of the plan: a kettle, and a cold plate held over it. */
  plan: [
    S(BLUE, "M14 60C14 46 46 46 46 60L49 84H11Z", 0.55), L(BLUE, "M14 60C14 46 46 46 46 60L49 84H11Z", 1.7), L(WHITE, "M20 50C20 32 40 32 40 50", 1.7), L(BLUE, "M46 62C54 62 52 52 60 50L62 55C56 57 56 68 47 70", 1.5),
    L(ORANGE, "M14 96C12 90 17 90 18 86C22 90 21 93 23 96M27 96C25 90 30 90 31 86C35 90 34 93 36 96M40 96C38 90 42 90 43 86C47 90 46 93 48 96", 1.5),
    L(WHITE, "M64 47C68 42 60 38 65 32M70 46C74 41 67 37 72 31M76 47C80 42 73 38 78 33", 1.3),
    L(YELLOW, "M50 24C54 30 86 30 92 22Z", 1.7), S(YELLOW, "M50 24C54 30 86 30 92 22Z", 0.6),
    ...[60, 71, 82].flatMap((x) => [S(BLUE, drop(x, 57 + (x % 3) * 3) + "Z", 0.9), L(BLUE, drop(x, 57 + (x % 3) * 3), 1)]),
    T(PINK, "You: boil the water.", 2, 9, 7.8), T(GREEN, "They: say what they see.", 98, 17.6, 7.8, "right"), T(WHITE, "steam", 82, 41, 6.6), T(WHITE, "water again", 62, 77, 6.6),
  ],
  /** The board summary: the water cycle, labelled. */
  note: [
    S(YELLOW, SUN, 0.85), L(YELLOW, SUN, 1.4), L(YELLOW, "M17 3V0M29 16H33M26 25L29 28M8 25L5 28M26 7L29 4M8 7L5 4M17 29V33", 1.4),
    S(BLUE, SEA, 0.6), L(BLUE, "M0 78C5 75 9 80 14 78S24 76 28 78S38 80 43 78", 1.5), L(BLUE, "M4 86C8 84 11 88 15 86S23 84 27 86M12 92C16 90 19 94 23 92S31 90 35 92", 1),
    S(GREEN, "M43 78C56 74 62 58 74 44C80 48 90 62 100 66V97H48Z", 0.5), L(GREEN, "M43 78C56 74 62 58 74 44C80 48 90 62 100 66", 1.7),
    S(WHITE, CLOUD, 0.5), L(WHITE, CLOUD, 1.5),
    L(PINK, "M14 72C18 66 10 62 14 54M22 72C26 66 18 62 22 54M30 72C34 66 26 62 30 54", 1.3), L(PINK, "M36 41C37 34 40 28 45 24M45 24L38 25M45 24L43 31", 1.6),
    L(BLUE, "M53 31L50 40M60 31L57 40M67 31L64 40M74 31L71 40", 1.5), L(BLUE, "M76 52C70 62 74 68 62 74C54 78 50 82 45 84", 2.2),
    T(PINK, "1. evaporation", 2, 49, 7.4), T(WHITE, "2. cloud", 88, 5, 7.4, "center"), T(BLUE, "3. rain", 100, 38.5, 7.4, "right"), T(WHITE, "4. river", 64, 86, 7.4),
  ],
  /** The note on paper, with one line changed. */
  print: [
    L(WHITE, "M16 3H70L84 17V97H16Z", 1.7), L(WHITE, "M70 3V17H84", 1.3), S(WHITE, "M16 3H70V17H84V97H16Z", 0.13),
    T(YELLOW, "The water cycle", 24, 14, 6.6), L(YELLOW, "M24 17.5H62", 0.8),
    T(WHITE, "1. The sun heats the sea.", 23, 30, 5.6), T(WHITE, "2. Steam rises and cools.", 23, 41, 5.6),
    T(WHITE, "3. Rain falls on the hills.", 23, 63, 5.6), T(WHITE, "4. Rivers carry it back.", 23, 74, 5.6),
    L(PINK, "M22 39.6L78 38", 0.9), T(PINK, "2. Vapour rises and cools.", 23, 51.4, 5.4),
    T(BLUE, "PDF", 25, 91, 9.5), T(GREEN, "Word", 54, 91, 9.5),
  ],
} as Record<string, (Mark & { m?: [number, number, number] })[]>;

/* ── Drawing ───────────────────────────────────────────────────────────── */
interface Ready { mark: Mark; path?: Path2D; from: number; to: number; long: number; box: number[]; m: [number, number, number] }
const ready = new WeakMap<object, Ready[]>();
function prepare(marks: (Mark & { m?: [number, number, number] })[]): Ready[] {
  const kept = ready.get(marks);
  if (kept) return kept;
  const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
  let at = 0;
  const list = marks.map((mark): Ready => {
    const m = mark.m ?? [0, 0, 1];
    let long = 0, cost: number, box = [0, 0, 0, 0];
    if (mark.kind === "text") cost = mark.text.length * mark.size * 0.3;
    else {
      el.setAttribute("d", mark.d);
      long = el.getTotalLength();
      cost = mark.kind === "line" ? long : 26;
      if (mark.kind === "shade") {
        const pts = Array.from({ length: 40 }, (_, i) => el.getPointAtLength((i / 39) * long));
        const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
        box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      }
    }
    // A short pause between strokes keeps the small ones visible
    const from = at;
    at += cost * m[2] ** 0.5 + 5;
    return { mark, path: mark.kind === "text" ? undefined : new Path2D(mark.d), from, to: at, long, box, m };
  });
  list.forEach((r) => { r.from /= at; r.to /= at; });
  ready.set(marks, list);
  return list;
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Draws a picture up to `done`, 0 to 1. */
export function sketch(g: Pen, marks: (Mark & { m?: [number, number, number] })[], area: Area, done: number, hand: string) {
  if (done <= 0) return;
  const k = Math.min(area.w, area.h) / 100;
  g.save();
  g.translate(area.x + (area.w - k * 100) / 2, area.y + (area.h - k * 100) / 2);
  g.scale(k, k);
  g.lineCap = g.lineJoin = "round";
  for (const { mark, path, from, to, long, box, m } of prepare(marks)) {
    const f = clamp((done - from) / (to - from));
    if (!f) continue;
    g.save();
    g.translate(m[0], m[1]);
    g.scale(m[2], m[2]);
    g.strokeStyle = g.fillStyle = mark.c;
    if (mark.kind === "line") {
      g.lineWidth = mark.w * (m[2] < 1 ? 1.55 : 1);
      if (f < 1) g.setLineDash([long * f, long + 1]);
      g.stroke(path!);
    } else if (mark.kind === "shade") {
      g.clip(path!);
      const [x0, y0, x1, y1] = box, gap = 2.9, reach = x1 - x0 + (y1 - y0) * 0.7, n = Math.ceil(reach / gap);
      // The side of the chalk: broad slanting strokes that leave some board showing
      g.lineWidth = gap * 0.98; g.globalAlpha = mark.a;
      g.beginPath();
      for (let i = 0; i <= n * f; i++) { const x = x0 + i * gap; g.moveTo(x, y0 - 1); g.lineTo(x - (y1 - y0) * 0.7, y1 + 1); }
      g.stroke();
    } else {
      g.font = `400 ${mark.size}px ${hand}`;
      g.textAlign = "left";
      const wide = g.measureText(mark.text).width, x = mark.at === "center" ? mark.x - wide / 2 : mark.at === "right" ? mark.x - wide : mark.x;
      if (f < 1) { g.beginPath(); g.rect(x - 1, mark.y - mark.size * 1.2, (wide + 2) * f, mark.size * 1.8); g.clip(); }
      g.lineWidth = mark.size * 0.035;
      g.fillText(mark.text, x, mark.y); g.strokeText(mark.text, x, mark.y);
    }
    g.restore();
  }
  g.restore();
}

const seeded = (a: number) => () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** The board itself, the grain that makes a line look like chalk, and a layer to draw on. */
export function createBoard(canvas: HTMLCanvasElement, clean = false) {
  const g = canvas.getContext("2d")!;
  const layer = document.createElement("canvas"), lg = layer.getContext("2d")!;
  const slate = document.createElement("canvas");
  const grain = document.createElement("canvas");
  let W = 1, H = 1, dpr = 1, holes: CanvasPattern | null = null;

  grain.width = grain.height = 256;
  const n = grain.getContext("2d")!, rand = seeded(9), dots = n.createImageData(256, 256);
  for (let i = 0; i < dots.data.length; i += 4) { const r = rand(); dots.data[i + 3] = r > 0.87 ? 225 : r > 0.66 ? 78 : 0; }
  n.putImageData(dots, 0, 0);

  function layout(w: number, h: number) {
    W = w; H = h; dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const c of [canvas, layer]) { c.width = W * dpr; c.height = H * dpr; }
    slate.width = W; slate.height = H;
    const s = slate.getContext("2d")!, r = seeded(3);
    s.fillStyle = BOARD; s.fillRect(0, 0, W, H);
    s.lineCap = "round"; s.filter = "blur(22px)";
    // Years of dusters: long, faint, overlapping swipes
    for (let i = 0; !clean && i < 46; i++) {
      const x = r() * W, y = r() * H, long = 160 + r() * 520, lean = (r() - 0.5) * 130;
      s.strokeStyle = `rgb(233 224 255 / ${0.01 + r() * 0.03})`; s.lineWidth = 40 + r() * 90;
      s.beginPath(); s.moveTo(x - long / 2, y); s.quadraticCurveTo(x, y + lean, x + long / 2, y + lean * 0.3); s.stroke();
    }
    lg.setTransform(dpr, 0, 0, dpr, 0, 0);
    holes = lg.createPattern(grain, "repeat");
    holes?.setTransform(new DOMMatrix().scale(1.1 / dpr * Math.max(1, dpr * 0.8)));
  }

  /** `rub` wipes that much of what is on the layer before `next` is drawn over it. */
  function draw(first: () => void, area: Area, rub: number, next?: () => void) {
    lg.clearRect(0, 0, W, H);
    first();
    let head: { x: number; y: number; a: number } | null = null;
    if (rub > 0) {
      const passes = 4, tall = area.h / passes, x0 = area.x - 10, x1 = area.x + area.w + 10;
      const pts = [[x0, area.y + tall * 0.4]];
      for (let i = 0; i < passes; i++) pts.push([i % 2 ? x0 : x1, area.y + tall * (i + 0.65)]);
      let left = rub * passes;
      lg.save();
      lg.globalCompositeOperation = "destination-out"; lg.globalAlpha = 0.94;
      lg.lineWidth = tall * 1.5; lg.lineCap = "round"; lg.lineJoin = "round";
      lg.beginPath(); lg.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length && left > 0; i++, left--) {
        const f = Math.min(1, left), x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f;
        lg.lineTo(x, y);
        head = { x, y, a: i % 2 ? 0.12 : -0.12 };
      }
      lg.stroke();
      lg.restore();
      if (rub >= 1) head = null;
    }
    next?.();
    if (holes) { lg.save(); lg.globalCompositeOperation = "destination-out"; lg.fillStyle = holes; lg.fillRect(0, 0, W, H); lg.restore(); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(slate, 0, 0, canvas.width, canvas.height);
    g.drawImage(layer, 0, 0);
    if (head) {
      const u = Math.min(150, area.w * 0.24) * dpr;
      g.save();
      g.translate(head.x * dpr, head.y * dpr); g.rotate(head.a - 0.3);
      g.fillStyle = "#cfc6de"; g.beginPath(); g.roundRect(-u / 2, u * 0.06, u, u * 0.2, u * 0.03); g.fill();
      g.fillStyle = "#c98242"; g.beginPath(); g.roundRect(-u / 2, -u * 0.18, u, u * 0.26, u * 0.05); g.fill();
      g.fillStyle = "#e09a58"; g.beginPath(); g.roundRect(-u * 0.44, -u * 0.13, u * 0.88, u * 0.07, u * 0.03); g.fill();
      g.restore();
    }
  }
  return { layout, draw, layer: lg };
}
