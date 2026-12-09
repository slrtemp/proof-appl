"use client";

import { useEffect } from "react";

export function ProofCardSpotlight() {
  useEffect(() => {
    const move = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-proof-card]");
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--spotlight-x", `${event.clientX - rect.left}px`);
      target.style.setProperty("--spotlight-y", `${event.clientY - rect.top}px`);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
  return null;
}
