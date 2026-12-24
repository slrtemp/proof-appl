"use client";

import Link from "next/link";
import { Manrope } from "next/font/google";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useId, useState } from "react";

const manrope = Manrope({ display: "swap", subsets: ["latin"], weight: "800" });

function LandingMark() {
  const id = useId().replace(/:/g, "");
  const shapeId = `landing-mark-shape-${id}`;
  const goldId = `landing-mark-gold-${id}`;
  const sheenId = `landing-mark-sheen-${id}`;
  const clipId = `landing-mark-clip-${id}`;

  return (
    <svg aria-hidden="true" className="landing-mark" width="26" height="26" viewBox="0 0 26 26" fill="none">
      <defs>
        <g id={shapeId}>
          <path d="M3.3 2.1h2.9v19.2l-.95 3.2-.65-2.4-1.3.85Z" />
          <path d="M7.25 2.7C13.1 1.15 19.5 2.9 22.5 7.55c-4.1-.05-7.6 1.6-10.95 4.65l-4.3 1.25Z" />
          <path d="M7.55 14.45c4.85-1.25 10.1-4.85 14.95-5.8-.45 5.2-4.4 8.8-10.7 8.8H7.55Z" />
        </g>
        <linearGradient id={goldId} x1="3" y1="2" x2="22" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FEF9C3" />
          <stop offset=".23" stopColor="#FDE68A" />
          <stop offset=".53" stopColor="#F59E0B" />
          <stop offset=".78" stopColor="#B45309" />
          <stop offset="1" stopColor="#FDE68A" />
        </linearGradient>
        <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#FEF9C3" stopOpacity="0" />
          <stop offset=".5" stopColor="#FEF9C3" stopOpacity=".85" />
          <stop offset="1" stopColor="#FEF9C3" stopOpacity="0" />
        </linearGradient>
        <clipPath id={clipId}><use href={`#${shapeId}`} /></clipPath>
      </defs>
      <use href={`#${shapeId}`} fill={`url(#${goldId})`} />
      <g clipPath={`url(#${clipId})`}>
        <path className="landing-mark-sheen" d="M-8 26 4-4h7L-1 26Z" fill={`url(#${sheenId})`} />
      </g>
    </svg>
  );
}

export function LandingNavigation({ signedIn }: { signedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let isScrolled = window.scrollY > 40;
    setScrolled(isScrolled);
    const updateScrollState = () => {
      const next = window.scrollY > 40;
      if (next === isScrolled) return;
      isScrolled = next;
      setScrolled(next);
    };
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header className={`landing-nav${scrolled ? " is-scrolled" : ""}`}>
      <div className="landing-nav-inner">
        <Link href="/" className="landing-wordmark" aria-label="Proof home">
          <LandingMark />
          <span className={manrope.className}>proof</span>
        </Link>
        <nav aria-label="Public navigation" className="landing-nav-links">
          <Link className="landing-nav-about" href="/welcome#about">About</Link>
          <Link href="/pricing">Pricing</Link>
          {!signedIn && <Link className="landing-nav-login" href="/login">Log in</Link>}
        </nav>
        <Link className="landing-nav-primary" href={signedIn ? "/" : "/login"}>
          {signedIn ? "Dashboard" : "Start your log"}
          {!signedIn && <ArrowUpRight aria-hidden="true" size={14} />}
        </Link>
      </div>
    </header>
  );
}
