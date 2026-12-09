"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";

import { ProofMark } from "@/components/proof-mark";

export function LandingNavigation({ signedIn }: { signedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 8);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header className={`landing-nav${scrolled ? " is-scrolled" : ""}`}>
      <div className="landing-nav-inner">
        <Link href="/" className="landing-wordmark" aria-label="Proof home">
          <ProofMark className="size-8 shadow-lg shadow-indigo-950/40" />
          <span>proof</span>
        </Link>
        <nav aria-label="Public navigation" className="landing-nav-links">
          <Link className="landing-nav-about" href="/welcome#about">About</Link>
          <Link href="/pricing">Pricing</Link>
          {!signedIn && <Link className="landing-nav-login" href="/login">Log in</Link>}
          <Link className="landing-nav-primary" href={signedIn ? "/" : "/login"}>
            {signedIn ? "Dashboard" : "Start your log"}
            {!signedIn && <ArrowUpRight aria-hidden="true" size={14} />}
          </Link>
        </nav>
      </div>
    </header>
  );
}
