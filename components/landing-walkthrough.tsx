"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Link2, Sparkles } from "lucide-react";

const steps = [
  { eyebrow: "01 / Capture", title: "Start with one small thing.", description: "A finished draft. A tricky fix. A new idea. Give the work a place to land, even when it feels unfinished." },
  { eyebrow: "02 / Grow", title: "See the work take shape.", description: "Every ship adds a leaf to your Proof Tree. Over time, the little things become something you can actually see." },
  { eyebrow: "03 / Share", title: "Let the story travel.", description: "Bring the steps behind a project together. Your profile is public by default; you can make it private in settings." },
];

export function LandingWalkthrough() {
  const [active, setActive] = useState(0);
  const step = steps[active];

  return (
    <section aria-labelledby="walkthrough-title" className="scroll-mt-24" id="preview">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div><p className="landing-eyebrow">A closer look / 01—03</p><h2 className="landing-section-heading mt-3" id="walkthrough-title">A little progress<br /><em>goes a long way.</em></h2></div>
        <p className="max-w-[260px] text-sm leading-6 text-[#a3a3b3]">A small ritual for the work in progress. Take a look around.</p>
      </div>
      <div className="landing-walkthrough overflow-hidden rounded-[28px] border border-white/[0.1]">
        <div className="grid min-h-[390px] lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col justify-between p-6 sm:p-10">
            <div aria-atomic="true" aria-live="polite">
              <p className="landing-eyebrow">{step.eyebrow}</p>
              <h3 className="mt-6 max-w-sm font-serif text-[38px] leading-[1.06] tracking-[-0.04em] sm:text-5xl">{step.title}</h3>
              <p className="mt-5 max-w-sm text-sm leading-7 text-[#aaaab9]">{step.description}</p>
            </div>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
              <div aria-label="Choose a step" className="flex gap-2">
                {steps.map((item, index) => <button aria-label={`Show ${item.eyebrow}`} aria-pressed={active === index} className={`min-h-11 min-w-11 rounded-full border text-xs transition-colors ${active === index ? "border-indigo-200/50 bg-indigo-200/15 text-white" : "border-white/10 text-[#a8a8b7] hover:border-white/30 hover:text-white"}`} key={item.eyebrow} onClick={() => setActive(index)} type="button">0{index + 1}</button>)}
              </div>
              <div className="flex gap-2">
                <button aria-label="Previous step" className="grid size-11 place-items-center rounded-full border border-white/10 text-muted hover:border-white/30 hover:text-white" onClick={() => setActive((active + steps.length - 1) % steps.length)} type="button"><ArrowLeft size={16} /></button>
                <button aria-label="Next step" className="grid size-11 place-items-center rounded-full border border-white/10 text-muted hover:border-white/30 hover:text-white" onClick={() => setActive((active + 1) % steps.length)} type="button"><ArrowRight size={16} /></button>
              </div>
            </div>
          </div>
          <div className="landing-walkthrough-art flex min-h-[270px] items-center justify-center overflow-hidden p-6 sm:min-h-[340px] sm:p-10" aria-label="Illustrative example">
            {active === 0 && <div className="landing-demo-sheet w-full max-w-[360px] rounded-[20px] border border-white/15 bg-[#1a1b29] p-6 shadow-2xl"><div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-indigo-200/70"><span>Today&apos;s ship / Example</span><Sparkles size={15} /></div><p className="mt-7 text-xl leading-8 tracking-[-0.03em]">Built the first working version of my project.</p><div className="mt-7 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5"><span className="rounded-full bg-indigo-300/10 px-3 py-1.5 text-[10px] text-indigo-200">Code</span><span className="rounded-full bg-white/5 px-3 py-1.5 text-[10px] text-[#b3b3c0]"><Link2 className="mr-1 inline" size={11} /> Optional link</span><span className="ml-auto text-[10px] text-emerald-200/80"><Check className="mr-1 inline" size={12} /> Logged</span></div></div>}
            {active === 1 && <div className="landing-demo-orbit relative grid size-[210px] place-items-center rounded-full border border-indigo-200/20 sm:size-[260px]"><div className="absolute inset-5 rounded-full border border-indigo-200/10" /><div className="absolute inset-12 rounded-full border border-indigo-200/10" /><div className="text-center"><span className="text-4xl text-indigo-200">✳</span><p className="mt-3 font-serif text-2xl">Small ships<br /><em>add up.</em></p></div><span className="absolute left-5 top-9 size-2 rounded-full bg-sky-200" /><span className="absolute bottom-10 right-5 size-2 rounded-full bg-purple-200" /></div>}
            {active === 2 && <div className="landing-demo-sheet w-full max-w-[360px] rounded-[20px] bg-[#eceaf7] p-6 text-[#292a40] shadow-2xl"><p className="text-[10px] uppercase tracking-[0.14em] text-[#737493]">Project story / Example</p><p className="mt-6 font-serif text-3xl leading-tight">From idea<br /><em className="text-[#787db4]">to something real.</em></p><div className="mt-7 space-y-3 border-t border-[#33355d]/15 pt-5 text-xs text-[#73758c]"><p>01 <span className="ml-3 text-[#34354c]">The idea</span></p><p>02 <span className="ml-3 text-[#34354c]">The work along the way</span></p><p>03 <span className="ml-3 text-[#34354c]">The outcome</span></p></div></div>}
          </div>
        </div>
      </div>
    </section>
  );
}
