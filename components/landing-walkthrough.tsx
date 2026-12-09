"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Link2, Sparkles } from "lucide-react";

import { LandingReveal, LandingSpotlight } from "@/components/landing-motion";

const steps = [
  { eyebrow: "01 / Capture", title: "Start with one small thing.", description: "A finished draft. A tricky fix. A new idea. Give the work a place to land, even when it feels unfinished." },
  { eyebrow: "02 / Grow", title: "See the work take shape.", description: "Every ship adds a leaf to your Proof Tree. Over time, the little things become something you can actually see." },
  { eyebrow: "03 / Share", title: "Let the story travel.", description: "Bring the steps behind a project together. Your profile is public by default; you can make it private in settings." },
];

export function LandingWalkthrough() {
  const [active, setActive] = useState(0);
  const step = steps[active];

  return (
    <section aria-labelledby="walkthrough-title" className="landing-capture scroll-mt-24" id="preview">
      <LandingReveal>
        <div className="landing-section-intro">
          <p className="landing-eyebrow">A closer look / 01—03</p>
          <h2 className="landing-section-heading" id="walkthrough-title">A little progress<br /><em>goes a long way.</em></h2>
          <p className="landing-section-description">A small ritual for the work in progress. Take a look around.</p>
        </div>
      </LandingReveal>
      <LandingReveal>
        <LandingSpotlight className="landing-capture-card">
          <div className="landing-capture-copy">
            <div aria-atomic="true" aria-live="polite">
              <p className="landing-eyebrow">{step.eyebrow}</p>
              <h3 className="landing-capture-title">{step.title}</h3>
              <p className="landing-capture-description">{step.description}</p>
            </div>
            <div className="landing-capture-controls">
              <div aria-label="Choose a step" className="flex gap-2">
                {steps.map((item, index) => <button aria-label={`Show ${item.eyebrow}`} aria-pressed={active === index} className={`landing-step-button${active === index ? " is-active" : ""}`} key={item.eyebrow} onClick={() => setActive(index)} type="button">0{index + 1}</button>)}
              </div>
              <div className="flex gap-2">
                <button aria-label="Previous step" className="landing-step-arrow" onClick={() => setActive((active + steps.length - 1) % steps.length)} type="button"><ArrowLeft size={16} /></button>
                <button aria-label="Next step" className="landing-step-arrow" onClick={() => setActive((active + 1) % steps.length)} type="button"><ArrowRight size={16} /></button>
              </div>
            </div>
          </div>
          <div className="landing-capture-art" aria-label="Illustrative example">
            {active === 0 && <div className="landing-demo-sheet"><div className="landing-demo-meta"><span>Today&apos;s ship / Example</span><Sparkles size={15} /></div><p className="landing-demo-copy">Built the first working version of my project.</p><div className="landing-demo-tags"><span className="landing-demo-code">Code</span><span className="landing-demo-link"><Link2 className="mr-1 inline" size={11} /> Optional link</span><span className="landing-demo-logged"><Check className="mr-1 inline" size={12} /> Logged</span></div></div>}
            {active === 1 && <div className="landing-demo-orbit"><div className="landing-demo-orbit-ring landing-demo-orbit-ring-one" /><div className="landing-demo-orbit-ring landing-demo-orbit-ring-two" /><div className="landing-demo-orbit-center"><span className="text-4xl text-indigo-200">✳</span><p className="landing-demo-orbit-title">Small ships<br /><em>add up.</em></p></div><span className="landing-demo-orbit-point landing-demo-orbit-point-one" /><span className="landing-demo-orbit-point landing-demo-orbit-point-two" /></div>}
            {active === 2 && <div className="landing-demo-project"><p className="landing-demo-project-label">Project story / Example</p><p className="landing-demo-project-title">From idea<br /><em>to something real.</em></p><div className="landing-demo-project-list"><p>01 <span>The idea</span></p><p>02 <span>The work along the way</span></p><p>03 <span>The outcome</span></p></div></div>}
          </div>
        </LandingSpotlight>
      </LandingReveal>
    </section>
  );
}
