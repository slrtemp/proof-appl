"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";

import { LandingReveal } from "@/components/landing-motion";

const questions = [
  ["Do I have to post every day?", "No. Proof is a gentle record, not a score. Rest is part of the work."],
  ["Can I see an example before making an account?", "Yes. Explore the example above to see how a daily entry can work."],
  ["Who can see my ships?", "Only ships on a public profile are visible. You can change profile visibility in Settings."],
  ["Is there a paid plan?", "Pro is coming soon. Proof is free to use today, and you can join the waitlist on the pricing page."],
];

const landingEase = [0.16, 1, 0.3, 1] as const;

export function LandingFaq() {
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();
  const accordionTransition = reducedMotion ? { duration: 0 } : { duration: 0.38, ease: landingEase };

  return (
    <section className="landing-faq" aria-labelledby="faq-title">
      <div className="landing-section-intro">
        <p className="landing-eyebrow">A little more clarity</p>
        <h2 className="landing-section-heading" id="faq-title">FAQ</h2>
      </div>
      <div className="landing-faq-list">
        {questions.map(([question, answer], index) => {
          const isOpen = openQuestion === index;
          const answerId = `landing-faq-answer-${index}`;
          return (
            <LandingReveal delay={index * 0.06} key={question}>
              <article className={`landing-faq-item${isOpen ? " is-open" : ""}`}>
                <h3>
                  <button
                    aria-controls={answerId}
                    aria-expanded={isOpen}
                    className="landing-faq-question"
                    onClick={() => setOpenQuestion(isOpen ? null : index)}
                    type="button"
                  >
                    <span>{question}</span>
                    <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={accordionTransition}>
                      <ChevronDown aria-hidden="true" size={17} />
                    </motion.span>
                  </button>
                </h3>
                <motion.div
                  animate={{ opacity: isOpen ? 1 : 0 }}
                  aria-hidden={!isOpen}
                  className="landing-faq-answer"
                  hidden={!isOpen}
                  id={answerId}
                  inert={!isOpen}
                  initial={false}
                  transition={accordionTransition}
                >
                  <p>{answer}</p>
                </motion.div>
              </article>
            </LandingReveal>
          );
        })}
      </div>
    </section>
  );
}
