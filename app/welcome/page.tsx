import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { getSiteUrl } from "@/lib/site-url";
import { getViewer } from "@/lib/viewer";

export default async function WelcomePage() {
  const { user } = await getViewer();
  return (
    <AppShell marketing>
      <main className="mx-auto max-w-[1080px] px-5 py-12 sm:px-8 sm:py-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Proof",
              url: getSiteUrl(),
              description: "A calm daily log for indie makers, builders, designers, and students shipping things.",
              applicationCategory: "ProductivityApplication",
              offers: [{ "@type": "Offer", price: "0", priceCurrency: "USD" }],
            }),
          }}
        />
        <section className="grid items-center gap-12 lg:grid-cols-[1fr_430px] lg:gap-16">
          <div>
            <p className="inline-flex min-h-8 items-center gap-2 rounded-full border border-indigo-300/15 bg-indigo-300/[0.06] px-3 text-[11px] font-medium text-indigo-100/80"><Sparkles size={13} /> A daily log for people who build</p>
            <h1 className="mt-6 max-w-[660px] text-[46px] font-semibold leading-[1.02] tracking-[-0.075em] sm:text-[64px]">The work behind<br />the win, <span className="landing-highlight">remembered.</span></h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-muted">Proof is a calm home for the work that usually goes unseen. Capture one small ship each day, watch your progress take shape, and share the story when you’re ready.</p>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted">For indie makers, builders, designers, and students shipping things—one small step at a time.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link className="inline-flex min-h-12 items-center gap-2 rounded-control bg-accent px-5 text-sm font-medium text-white shadow-lg shadow-indigo-950/40 transition-all hover:-translate-y-px hover:bg-[#7476ff]" href={user ? "/" : "/login"}>{user ? "Go to your dashboard" : "Enter Proof"} <ArrowRight size={15} /></Link>
              <Link className="inline-flex min-h-12 items-center gap-2 rounded-control border border-white/[0.1] px-5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.04]" href="#preview">See how it works</Link>
            </div>
            <p className="mt-4 text-[11px] text-muted">Free for the essentials <span className="px-1.5 text-white/20">·</span> No card required</p>
            <div className="mt-7 max-w-md border-t border-white/[0.08] pt-4" aria-label="How Proof works: log a ship, grow your tree, share your story">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted">From small steps to a story</p>
              <div className="relative mt-3 grid grid-cols-3 text-[11px] text-indigo-100/80">
                <span>01 <span className="text-muted">/</span> Log a ship</span>
                <span>02 <span className="text-muted">/</span> Grow your tree</span>
                <span>03 <span className="text-muted">/</span> Share your story</span>
              </div>
              <div aria-hidden="true" className="relative mt-3 h-px bg-white/[0.08]"><span className="landing-journey-marker absolute top-0 h-px w-1/3 bg-indigo-300/75" /></div>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-card border border-white/[0.09] bg-gradient-to-b from-[#17171d] to-surface p-5 shadow-2xl shadow-black/30">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-300/70 to-transparent" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-200/70">A little progress, every day</p>
            <p className="mt-10 max-w-xs text-3xl font-medium leading-tight tracking-[-0.06em]">The work is the story.</p>
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted">Keep a record of the steps, not just the finish line.</p>
            <div className="mt-10 flex items-center gap-3 border-t border-white/[0.07] pt-5 text-xs text-muted"><span className="grid size-8 place-items-center rounded-full bg-indigo-300/10 text-indigo-200"><Check size={14} /></span> Made for the work in progress</div>
          </div>
        </section>
        <section className="mt-20 grid scroll-mt-24 gap-3 border-t border-white/[0.08] pt-8 sm:grid-cols-3" id="about">
          {[["01", "Ship daily", "One honest sentence. A link if you want. That’s the whole ritual."], ["02", "See the pattern", "A streak and a year of activity, without turning your life into a scoreboard."], ["03", "Share what matters", "A clean public page and share card. No performative productivity." ]].map(([number, title, text]) => (
            <article className="rounded-card border border-white/[0.07] bg-white/[0.015] p-5 transition-colors hover:border-white/[0.12] hover:bg-white/[0.025]" key={number}><p className="text-[10px] font-medium tracking-[0.14em] text-indigo-200/70">{number} <span className="text-white/25">/ 03</span></p><h2 className="mt-4 text-base font-medium tracking-[-0.03em]">{title}</h2><p className="mt-2 text-sm leading-6 text-muted">{text}</p></article>
          ))}
        </section>
        <section className="mt-16 rounded-card border border-white/[0.08] bg-surface p-5 sm:p-7" aria-labelledby="plans-summary">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div><h2 className="text-lg font-medium" id="plans-summary">Free to start. Pro when it helps.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted">Free includes the daily log, Proof Tree, public profile, and share cards. Pro adds deeper analytics, builder progression, monthly tree insights, and more share-card options.</p></div>
            <Link className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-control border border-white/[0.1] px-4 text-xs font-medium hover:bg-white/[0.04]" href="/pricing">Compare plans <ArrowRight size={14} /></Link>
          </div>
        </section>
        <section className="mt-16 grid gap-3 sm:grid-cols-2" aria-labelledby="faq-title">
          <h2 className="text-xl font-medium sm:col-span-2" id="faq-title">A few common questions</h2>
          {[
            ["Do I have to post every day?", "No. Proof is a gentle record, not a score. Rest is part of the work."],
            ["Can I see an example before making an account?", "Yes. Take a look at the small example below to see how a daily entry can work."],
            ["Who can see my ships?", "Ships on a public profile can be seen by anyone. Your account log is protected by account-level access rules."],
            ["Is there a paid plan?", "Pro is coming soon. Proof is free to use today, and you can join the waitlist on the pricing page."],
          ].map(([question, answer]) => (
            <article className="rounded-card border border-white/[0.08] bg-surface p-4" key={question}><h3 className="text-sm font-medium">{question}</h3><p className="mt-2 text-xs leading-5 text-muted">{answer}</p></article>
          ))}
        </section>
        <section className="mt-16 overflow-hidden rounded-card border border-white/[0.08] bg-surface" aria-labelledby="founder-note-title">
          <div className="grid lg:grid-cols-[0.72fr_1.28fr]">
            <div className="flex flex-col justify-between border-b border-white/[0.08] bg-white/[0.02] p-6 sm:p-8 lg:border-b-0 lg:border-r">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">A note from the founder</p>
                <h2 className="mt-5 max-w-xs text-3xl font-semibold leading-[1.05] tracking-[-0.065em]" id="founder-note-title">Built between classes, for the long game.</h2>
              </div>
              <p className="mt-8 text-xs text-muted">Markens Rene <span className="px-1.5 text-white/20">/</span> Founder of Proof</p>
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-base leading-7 text-[#c5c5cc]">
                Hello, my name is Markens. I’m 18 and a first-year student studying computer science at Wentworth Institute of Technology. I believe meaningful things are built one small, consistent step at a time—and that the work behind an idea deserves to be seen, not just the finished result.
              </p>
              <p className="mt-4 text-sm leading-7 text-muted">
                I started Proof to give builders a simple place to record what they actually shipped: the late-night fix, the first draft, the experiment that taught you something. Not another pressure-filled productivity score. Just a clear record that you showed up, room to reflect, and a way to share the journey with people who care.
              </p>
              <p className="mt-4 text-sm leading-7 text-muted">Thanks for being here and building alongside me. Small ships add up.</p>
            </div>
          </div>
        </section>
        <section className="mt-16 scroll-mt-24 border-t border-white/[0.08] pt-8" id="preview" aria-labelledby="preview-title">
          <div className="grid gap-6 sm:grid-cols-[1fr_1.1fr] sm:items-center">
            <div><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-200/70">A glimpse inside</p><h2 className="mt-3 text-3xl font-semibold tracking-[-0.06em]" id="preview-title">One small step, captured.</h2><p className="mt-3 max-w-sm text-sm leading-6 text-muted">An example of a daily entry. Your own space grows with the work you choose to record.</p></div>
            <div className="rounded-card border border-white/[0.08] bg-surface p-6"><p className="text-[10px] uppercase tracking-[0.14em] text-muted">Example entry</p><p className="mt-4 text-lg leading-7 tracking-[-0.03em]">Turned an early idea into a first working version.</p><div className="mt-5 flex items-center gap-2 text-xs text-indigo-200/80"><Check size={14} /> A step worth remembering</div></div>
          </div>
        </section>
        <div className="mt-14 flex flex-col justify-between gap-4 rounded-card border border-white/[0.08] bg-surface p-6 sm:flex-row sm:items-center">
          <div><h2 className="text-lg font-medium tracking-[-0.04em]">Start with the thing you did today.</h2><p className="mt-1 text-sm text-muted">No backlog. No setup. Just one ship.</p></div>
          <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-accent px-4 text-sm font-medium text-white hover:bg-[#7476ff]" href={user ? "/" : "/login"}>{user ? "Go to your dashboard" : "Enter Proof"} <ArrowRight size={15} /></Link>
        </div>
      </main>
    </AppShell>
  );
}
