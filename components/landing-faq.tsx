"use client";

import { useState } from "react";

const questions = [
  ["Do I have to post every day?", "No. Proof is a gentle record, not a score. Rest is part of the work."],
  ["Can I see an example before making an account?", "Yes. Take a look at the small example below to see how a daily entry can work."],
  ["Who can see my ships?", "Ships on a public profile can be seen by anyone. Your account log is protected by account-level access rules."],
  ["Is there a paid plan?", "Pro is coming soon. Proof is free to use today, and you can join the waitlist on the pricing page."],
];

export function LandingFaq() {
  const [paused, setPaused] = useState(false);

  return (
    <section className="landing-faq mt-20 overflow-hidden rounded-[28px] py-7 text-[#25243d] sm:py-9" aria-labelledby="faq-title">
      <div className="flex flex-wrap items-end justify-between gap-4 px-6 sm:px-9">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#555a87]">A little more clarity</p>
          <h2 className="mt-2 text-2xl font-medium tracking-[-0.05em] sm:text-3xl" id="faq-title">A few common questions.</h2>
        </div>
        <button aria-pressed={paused} className="landing-faq-toggle min-h-10 rounded-full border border-[#545784]/25 px-4 text-xs font-medium text-[#383c62] hover:bg-white/40" onClick={() => setPaused(!paused)} type="button">
          {paused ? "Play questions" : "Pause questions"}
        </button>
      </div>
      <div className="landing-faq-window mt-7" data-paused={paused}>
        <div className="landing-faq-track">
          {[0, 1].map((copy) => (
            <div aria-hidden={copy === 1 ? true : undefined} className={`landing-faq-group${copy === 1 ? " landing-faq-copy" : ""}`} key={copy}>
              {questions.map(([question, answer]) => (
                <article className="landing-faq-card rounded-[20px] border border-white/60 bg-white/45 p-5" key={question}>
                  <h3 className="text-sm font-semibold leading-5">{question}</h3>
                  <p className="mt-3 text-xs leading-5 text-[#50536d]">{answer}</p>
                </article>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
