"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { Manrope } from "next/font/google";
import { ReleaseBadge } from "@/components/release";
import SketchHero, { biro } from "./SketchHero";
import "./landing.css";

const manrope = Manrope({ subsets: ["latin"] });
const LOGO_URL = "https://res.cloudinary.com/drh4ma3hj/image/upload/v1779473509/SabiNote_Purple_SVG_tlzlqm.svg";

/** Every claim on this page is true of the product: see /generate, /notes/[id] and /wallet. */
const STEPS: [title: string, text: string][] = [
  ["You pick the week.", "Choose your state, class, subject and term. The topic comes from the scheme of work, so there is nothing to copy out."],
  ["It drafts the plan first.", "Objectives, materials, and each step of the lesson: what you do and what your students do. Correct it before you go on."],
  ["Then the full note.", "Each sub-topic explained, with worked examples and a summary to put on the board."],
  ["Edit it, then print it.", "The questions come with their answers. Change any part of the note, then download it as a PDF or a Word file."],
];

/** An example, shortened. The headings are the ones on the note page. */
const NOTE: [heading: string, lines: string[]][] = [
  ["Objectives", ["Say what principal, rate and time mean.", "Work out simple interest from all three."]],
  ["Lesson presentation", ["Step 1: Musa borrows ₦5,000 and pays back ₦5,500. Ask the class what the extra ₦500 is for."]],
  ["Subject content", ["₦20,000 at 5% a year for 3 years: 20,000 × 5 × 3 ÷ 100 = ₦3,000"]],
  ["Board summary", ["Interest = principal × rate × time ÷ 100"]],
  ["Evaluation questions", ["Find the interest on ₦8,000 at 10% a year for 2 years. Answer: ₦1,600"]],
  ["Assignment", ["Compare two loans and say which one costs less."]],
];
/** How many parts of the note are written by the end of each step. */
const WRITTEN = [0, 2, 4, 6];

const PARTS = [
  "Objectives", "Previous knowledge", "Entry behaviour", "Instructional materials", "Reference books", "Lesson presentation",
  "Subject content", "Worked examples", "Board summary", "Evaluation questions", "Lesson summary", "Assignment",
];

/** The packages on the wallet page. A plan is 8 Parats and a note is 12. */
const FULL_NOTE = 20;
const PACKS = [[50, 250], [100, 500], [500, 2000]] as const;

function Nav() {
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      bar.current?.style.setProperty("--done", room > 0 ? Math.min(1, window.scrollY / room).toFixed(4) : "0");
    };
    const queue = () => { raf ||= requestAnimationFrame(measure); };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); };
  }, []);

  return (
    <header ref={bar} className="ln-nav" data-ln-nav="">
      <a className="ln-skip" href="#more">Skip the animation</a>
      <Link href="/" className="ln-logo">
        {/* eslint-disable-next-line @next/next/no-img-element -- the same hosted logo the app uses */}
        <img src={LOGO_URL} alt="SabiNote" />
      </Link>
      <nav aria-label="Main">
        <a href="#more" className="ln-cell">What is in a note</a>
        <a href="#cost" className="ln-cell">What it costs</a>
      </nav>
      <Link href="/auth/login" className="ln-cell">Log in</Link>
      <Link href="/auth/register" className="ln-cell ln-go">Sign up</Link>
    </header>
  );
}

export default function LandingPage() {
  return (
    <div className={`ln ${manrope.className}`}>
      <Nav />
      <main>
        <SketchHero
          steps={STEPS.length}
          inside={(step) => (
            <div className="ln-spread">
              <div className="ln-steps">
                {STEPS.map(([title, text], i) => (
                  <div key={title} data-on={i === step ? "" : undefined}><h2>{title}</h2><p>{text}</p></div>
                ))}
              </div>
              <div className="ln-note" aria-hidden="true">
                <div className="ln-note-top"><span>JSS 2</span><span>Mathematics</span><span>Week 5</span><span>40 minutes</span></div>
                <div className="ln-topic"><span>Topic</span><b className={biro.className}>Simple interest</b></div>
                {NOTE.map(([heading, lines], i) => (
                  <div key={heading} className="ln-part" data-on={i < WRITTEN[step] ? "" : undefined} style={{ "--i": i - (WRITTEN[step - 1] ?? 0) } as CSSProperties}>
                    <strong>{heading}</strong><div>{lines.map((l) => <p key={l}>{l}</p>)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        >
          <h1>You pick the week. SabiNote writes the lesson note.</h1>
          <p>For Nigerian teachers, from Primary 1 to SSS 3. Planned from the scheme of work.</p>
          <div className="ln-actions">
            <Link href="/auth/register" className="ln-button">Write your first note free</Link>
            <Link href="/auth/login" className="ln-link">Log in</Link>
          </div>
        </SketchHero>

        <section className="ln-parts" id="more">
          <h2>What is in a note</h2>
          <ul>{PARTS.map((p) => <li key={p}>{p}</li>)}</ul>
          <div>
            <p>Lessons run from 30 to 80 minutes, in any of the three terms. Where SabiNote has your state’s scheme of work it uses that. Where it does not, it uses the national one.</p>
            <p>It is a draft, and it can be wrong. Read it through before class, the way you would check a note from a colleague.</p>
          </div>
        </section>

        <section className="ln-cost" id="cost">
          <div>
            <h2>Your first full note is free.</h2>
            <p>Notes are paid for with Parats, SabiNote’s credits. A plan takes 8 and the full note takes 12. A new account starts with 24. There is no subscription.</p>
          </div>
          <table>
            <thead><tr><th scope="col">Top up</th><th scope="col">Price</th><th scope="col">For each full note</th></tr></thead>
            <tbody>
              {PACKS.map(([parats, naira]) => (
                <tr key={parats}><th scope="row">{parats} Parats</th><td>₦{naira.toLocaleString("en")}</td><td>₦{(naira / parats) * FULL_NOTE}</td></tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="ln-end">
          <h2>What are you teaching on Monday?</h2>
          <p>Any teacher can sign up. Your school does not have to.</p>
          <div className="ln-actions">
            <Link href="/auth/register" className="ln-button">Write your first note free</Link>
            <Link href="/auth/login" className="ln-link">Log in</Link>
          </div>
        </section>
      </main>
      <footer className="ln-footer">
        <nav aria-label="Footer">
          <Link href="/auth/login">Log in</Link><Link href="/auth/register">Sign up</Link><a href="https://pln.ng">ParaLearn, for schools</a>
        </nav>
        <div><span>© {new Date().getFullYear()} Parakletus Technologies</span><ReleaseBadge variant="dark" /></div>
      </footer>
    </div>
  );
}
