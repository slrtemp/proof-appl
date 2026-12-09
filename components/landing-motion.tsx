"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const landingEase = [0.16, 1, 0.3, 1] as const;

export function LandingReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.7, ease: landingEase, delay }}
    >
      {children}
    </motion.div>
  );
}

export function LandingHeroFrame({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const rotateX = useTransform(scrollY, [0, 480], [4, 0]);
  const y = useTransform(scrollY, [0, 600], [0, 34]);

  return (
    <motion.div className="landing-hero-frame" style={reducedMotion ? undefined : { rotateX, y }}>
      {children}
    </motion.div>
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

export function LandingShipCounter({ count, animate }: { count: number; animate: boolean }) {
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

  return <span aria-label={`${count} ${count === 1 ? "ship" : "ships"}`} ref={counterRef}>{visibleCount} {visibleCount === 1 ? "ship" : "ships"}</span>;
}
