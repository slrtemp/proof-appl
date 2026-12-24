"use client";

import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";

const landingEase = [0.16, 1, 0.3, 1] as const;

export function useLandingReducedMotion() {
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && Boolean(reducedMotion);
}

export function LandingMobileScrollOptimization() {
  useEffect(() => {
    const page = document.querySelector(".landing-page");
    if (!page) return;

    const touchDevice = window.matchMedia("(hover: none) and (pointer: coarse)");
    let timer: ReturnType<typeof setTimeout> | undefined;
    const resume = () => {
      page.removeAttribute("data-scrolling");
      if (timer) clearTimeout(timer);
      timer = undefined;
    };
    const onScroll = () => {
      if (!touchDevice.matches) return;
      if (timer === undefined) page.setAttribute("data-scrolling", "");
      if (timer) clearTimeout(timer);
      timer = setTimeout(resume, 150);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    touchDevice.addEventListener("change", resume);
    return () => {
      window.removeEventListener("scroll", onScroll);
      touchDevice.removeEventListener("change", resume);
      resume();
    };
  }, []);

  return null;
}

export function LandingReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reducedMotion = useLandingReducedMotion();

  return (
    <motion.div
      className={className}
      data-landing-reveal
      initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
      animate={reducedMotion ? { opacity: 1, y: 0, scale: 1 } : undefined}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.15 }}
      transition={{ duration: reducedMotion ? 0 : 0.45, ease: landingEase, delay: reducedMotion ? 0 : delay }}
    >
      {children}
    </motion.div>
  );
}

export function ScrollSection({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useLandingReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [45, 0, 0, 75]);
  const scale = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0.96, 1, 1, 0.94]);
  const opacity = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0, 1, 1, 0]);

  return (
    <div className={className} ref={ref}>
      <motion.div className="landing-scroll-content" data-scroll-section style={reducedMotion ? { y: 0, scale: 1, opacity: 1 } : { y, scale, opacity }}>
        {children}
      </motion.div>
    </div>
  );
}

export function LandingHeroFrame({ children }: { children: ReactNode }) {
  const reducedMotion = useLandingReducedMotion();
  const { scrollY } = useScroll();
  const rotateX = useTransform(scrollY, [0, 480], [8, 0]);

  return (
    <motion.div className="landing-hero-frame" style={reducedMotion ? { rotateX: 0 } : { rotateX }}>
      {children}
    </motion.div>
  );
}

export function LandingHeadline() {
  const reducedMotion = useLandingReducedMotion();
  return (
    <h1 aria-label="See how much you're actually building." className="landing-hero-title" id="landing-title">
      {["See how much you're", "actually building."].map((line, index) => (
        <span className="landing-headline-mask" key={line}>
          <motion.span
            className="landing-headline-line"
            initial={reducedMotion ? false : { y: 24, opacity: 0 }}
            animate={reducedMotion ? { y: 0, opacity: 1 } : undefined}
            whileInView={reducedMotion ? undefined : { y: 0, opacity: 1 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.6, ease: landingEase, delay: index * 0.12 }}
          >{index === 1 ? <motion.span
              className="landing-animated-gradient"
              animate={reducedMotion ? { backgroundPosition: "0% 50%" } : { backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
              transition={reducedMotion ? { duration: 0 } : { duration: 6, ease: "linear", repeat: Infinity }}
            >{line}</motion.span> : line}</motion.span>
        </span>
      ))}
    </h1>
  );
}

export function FounderNote({ children }: { children: ReactNode }) {
  const founderRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: founderRef, offset: ["start 75%", "end 85%"] });
  const rawPathLength = useTransform(scrollYProgress, [0.15, 0.85], [0, 1]);
  const pathLength = useSpring(rawPathLength, { stiffness: 220, damping: 32 });

  return (
    <section aria-labelledby="founder-note-title" className="landing-founder" ref={founderRef}>
      {children}
      <div className="landing-founder-signature"><FounderSignature pathLength={pathLength} /><strong>Markens Rene</strong><span>Founder of Proof</span></div>
    </section>
  );
}

function FounderSignature({ pathLength }: { pathLength: MotionValue<number> }) {
  const gradientId = `signature-gold-${useId().replace(/:/g, "")}`;
  const reducedMotion = useLandingReducedMotion();

  return (
    <svg aria-hidden="true" className="landing-signature-mark" viewBox="0 0 220 65">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FDE68A" />
          <stop offset=".5" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <motion.path
        d="M5 46 C9 34 14 17 20 12 C24 9 20 34 19 43 C24 32 30 18 35 14 C41 8 35 35 35 43 C38 37 40 33 44 31 C49 28 51 31 48 36 C46 41 41 44 40 41 C38 37 44 31 50 31 C48 36 47 43 51 42 C55 41 56 34 59 32 C62 30 61 34 65 32 M64 42 C67 31 70 21 73 15 C76 9 78 13 76 18 C74 24 70 31 67 34 M68 36 C73 33 77 30 79 32 C80 34 75 37 71 37 C74 40 76 43 80 42 C84 41 86 37 87 34 C89 30 94 31 93 34 C92 37 88 38 84 38 C83 43 90 44 95 39 C98 36 99 32 101 32 C104 32 100 41 102 42 C105 43 108 33 112 32 C117 30 111 42 115 42 C118 42 122 39 123 37 C120 36 119 35 121 32 C123 30 127 30 128 31 C125 32 123 34 126 36 C130 39 126 43 120 43 M137 45 C141 34 145 21 148 12 C154 9 163 11 163 17 C163 23 156 27 148 27 C155 26 157 32 158 38 C159 43 162 44 165 41 C169 38 170 34 172 33 C175 30 179 31 178 34 C177 37 173 38 169 38 C168 43 175 44 180 39 C183 36 184 32 186 32 C189 32 185 41 187 42 C190 43 193 33 197 32 C202 30 196 42 200 42 C204 42 206 37 208 34 C210 30 215 31 214 34 C213 37 209 38 205 38 C204 43 211 44 217 39 M127 52 C147 48 181 49 213 47"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ pathLength: reducedMotion ? 1 : pathLength }}
      />
    </svg>
  );
}

export function LandingSpotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  function trackPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
  }

  return (
    <div className={`landing-spotlight ${className}`} onPointerMove={trackPointer}>
      {children}
    </div>
  );
}

export function LandingShipCounter({ count, animate, roll = false }: { count: number; animate: boolean; roll?: boolean }) {
  const [visibleCount, setVisibleCount] = useState(animate ? 0 : count);
  const counterRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const element = counterRef.current;
    if (!animate || !element) return;
    if (reducedMotion) {
      setVisibleCount(count);
      return;
    }

    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const update = (now: number) => {
        const progress = Math.min((now - start) / 850, 1);
        setVisibleCount(Math.round(count * progress));
        if (progress < 1) frame = requestAnimationFrame(update);
      };
      frame = requestAnimationFrame(update);
    }, { threshold: 0.6 });

    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [animate, count, reducedMotion]);

  const displayedCount = animate ? visibleCount : count;
  return <span aria-label={`${count} ${count === 1 ? "ship" : "ships"}`} ref={counterRef}>
    {roll ? <span aria-hidden="true" className="landing-counter-roll"><AnimatePresence initial={false} mode="popLayout">
      <motion.span key={displayedCount} initial={reducedMotion ? false : { y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reducedMotion ? undefined : { y: "-100%", opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.25 }}>{displayedCount}</motion.span>
    </AnimatePresence></span> : displayedCount} {displayedCount === 1 ? "ship" : "ships"}
  </span>;
}
