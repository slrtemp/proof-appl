"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";

import { LandingSpotlight, ScrollSection, useLandingReducedMotion } from "@/components/landing-motion";
import { ProofTree } from "@/components/proof-tree";
import { CATEGORIES, type ShipCategory, type Ship } from "@/lib/types";

const steps = [
  { eyebrow: "01 / Capture", title: "Start with one small thing.", description: "A finished draft. A tricky fix. A new idea. Give the work a place to land, even when it feels unfinished." },
  { eyebrow: "02 / Grow", title: "See the work take shape.", description: "Every ship adds a leaf to your Proof Tree. Over time, the little things become something you can actually see." },
  { eyebrow: "03 / Share", title: "Let the story travel.", description: "Bring the steps behind a project together. Your profile is public by default; you can make it private in settings." },
];

const exampleFeed = [
  { time: "09:41", category: "Code", text: "Built the first working version of my project." },
  { time: "11:24", category: "Design", text: "Refined the onboarding flow." },
  { time: "14:06", category: "Marketing", text: "Shared an update with the community." },
  { time: "16:12", category: "Launch", text: "Published a first version." },
  { time: "17:30", category: "Learning", text: "Explored a new approach." },
];

export function LandingWalkthrough({ ships }: { ships: Ship[] }) {
  const [active, setActive] = useState(0);
  const [category, setCategory] = useState<ShipCategory | null>(null);
  const reducedMotion = useLandingReducedMotion();
  const treeViewportRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: treeViewportRef, offset: ["start end", "end start"] });
  const treeY = useTransform(scrollYProgress, [0, 1], [12, -12]);
  const treeRotateX = useTransform(scrollYProgress, [0, 1], [4, -4]);
  const step = steps[active];
  const filteredFeed = category ? exampleFeed.filter((item) => item.category === category) : exampleFeed;

  return (
    <section aria-labelledby="walkthrough-title" className="landing-capture scroll-mt-24" id="preview">
      <ScrollSection>
        <div className="landing-section-intro">
          <p className="landing-eyebrow">A closer look / 01—03</p>
          <h2 className="landing-section-heading" id="walkthrough-title">A little progress<br /><em>goes a long way.</em></h2>
          <p className="landing-section-description">A small ritual for the work in progress. Take a look around.</p>
        </div>
      </ScrollSection>
      <div className="landing-feature-grid">
      <ScrollSection className="landing-feature-reveal">
        <LandingSpotlight className="landing-feature-card landing-capture-card">
          <div className="landing-capture-copy">
            <div aria-atomic="true" aria-live="polite" className="landing-step-content">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step.eyebrow} initial={reducedMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reducedMotion ? undefined : { opacity: 0, y: -6 }} transition={{ duration: reducedMotion ? 0 : 0.15 }}>
                  <p className="landing-eyebrow">{step.eyebrow}</p>
                  <h3 className="landing-capture-title">{step.title}</h3>
                  <p className="landing-capture-description">{step.description}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="landing-capture-controls">
              <div aria-label="Choose a step; press 1, 2, or 3 while focused" className="flex gap-2" role="group">
                {steps.map((item, index) => <button aria-label={`Show ${item.eyebrow}`} aria-pressed={active === index} className={`landing-step-button${active === index ? " is-active" : ""}`} key={item.eyebrow} onClick={() => setActive(index)} onKeyDown={(event) => { if (["1", "2", "3"].includes(event.key)) { event.preventDefault(); setActive(Number(event.key) - 1); } }} type="button">{active === index && <motion.span className="landing-step-indicator" layoutId={reducedMotion ? undefined : "landing-active-step"} transition={{ duration: reducedMotion ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }} />}<kbd aria-hidden="true">{index + 1}</kbd></button>)}
              </div>
              <div className="flex gap-2">
                <button aria-label="Previous step" className="landing-step-arrow" onClick={() => setActive((active + steps.length - 1) % steps.length)} type="button"><ArrowLeft size={16} /></button>
                <button aria-label="Next step" className="landing-step-arrow" onClick={() => setActive((active + 1) % steps.length)} type="button"><ArrowRight size={16} /></button>
              </div>
            </div>
          </div>
          <div className="landing-feed" aria-label="Illustrative recent ships">
            <div className="landing-feed-header"><span>Today&apos;s ships</span><span className="landing-live-status"><i aria-hidden="true" /> Live record · Example</span></div>
            <div aria-label="Filter example ships by category" className="landing-feed-filters" role="group">
              {[null, ...CATEGORIES].map((item) => {
                const selected = category === item;
                return <button aria-pressed={selected} key={item ?? "all"} onClick={() => setCategory(selected ? null : item)} type="button">
                  {selected && <motion.span className="landing-filter-indicator" layoutId={reducedMotion ? undefined : "landing-active-filter"} transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 30 }} />}
                  <span>{item ?? "All"}</span>
                </button>;
              })}
            </div>
            <p className="sr-only" aria-live="polite">{filteredFeed.length} example {filteredFeed.length === 1 ? "ship" : "ships"} shown</p>
            <AnimatePresence initial={false}>
              {filteredFeed.map(({ time, category: itemCategory, text }) => (
                <motion.div className="landing-feed-row" key={itemCategory} layout={!reducedMotion} initial={reducedMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={reducedMotion ? undefined : { opacity: 0, y: -4 }} transition={{ duration: reducedMotion ? 0 : 0.15 }}>
                  <time>{time}</time><span className="landing-feed-text">{text}{time === "09:41" && <span aria-hidden="true" className="landing-feed-cursor" />}</span>
                  <span className={`landing-feed-category landing-category-${itemCategory.toLowerCase()}`}><i aria-hidden="true" />{itemCategory}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </LandingSpotlight>
      </ScrollSection>
      <ScrollSection className="landing-feature-reveal">
        <LandingSpotlight className="landing-feature-card landing-feature-tree">
          <div className="landing-figure-header"><span>FIG 0.1 — LIVING RECORD</span><span className="landing-figure-status"><i aria-hidden="true" />{ships.length} ships logged</span></div>
          <div className="landing-tree-viewport" ref={treeViewportRef}>
            <motion.div className="landing-tree-parallax" style={reducedMotion ? undefined : { y: treeY, rotateX: treeRotateX }}>
              <ProofTree animateLeavesOnView pauseOffscreen ships={ships} />
            </motion.div>
          </div>
          <p className="landing-figure-caption">Illustrative example · Each ship adds a leaf.</p>
        </LandingSpotlight>
      </ScrollSection>
      </div>
    </section>
  );
}
