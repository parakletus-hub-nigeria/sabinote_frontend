"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Manrope } from "next/font/google";
import { ReleaseBadge } from "@/components/release";
import Chalkboard, { Monday, hand } from "./Chalkboard";
import "./landing.css";

const manrope = Manrope({ subsets: ["latin"] });
const LOGO_URL = "https://res.cloudinary.com/drh4ma3hj/image/upload/v1779473509/SabiNote_Purple_SVG_tlzlqm.svg";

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
      <noscript><style>{`.ln .cb{height:auto}.ln .cb-view{position:static;height:auto;padding:calc(var(--nav) + 40px) var(--edge) 60px}.ln .cb-view canvas,.ln .cb-lesson,.ln .cb-picks{display:none}.ln .cb-words.cb-words{position:static;opacity:1;visibility:visible;width:auto;max-width:900px;margin:0 0 60px}`}</style></noscript>
      <Nav />
      <main>
        <Chalkboard>
          <h1>You pick the week. SabiNote writes the lesson note.</h1>
          <p>For Nigerian teachers, from Primary 1 to SSS 3. Planned from the scheme of work.</p>
          <div className="ln-actions">
            <Link href="/auth/register" className="ln-button">Write your first note free</Link>
            <Link href="/auth/login" className="ln-link">Log in</Link>
          </div>
        </Chalkboard>

        <section className="ln-parts" id="more">
          <h2>What is in a note</h2>
          <ul className={hand.className}>{PARTS.map((p) => <li key={p}>{p}</li>)}</ul>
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

        <Monday>
          <p>Any teacher can sign up. Your school does not have to.</p>
          <div className="ln-actions">
            <Link href="/auth/register" className="ln-button">Write your first note free</Link>
            <Link href="/auth/login" className="ln-link">Log in</Link>
          </div>
        </Monday>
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
