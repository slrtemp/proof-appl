import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, ChefHat, Code2, Footprints, Sparkles, Users } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { LandingFaq } from "@/components/landing-faq";
import { LandingWalkthrough } from "@/components/landing-walkthrough";
import { PortfolioPreview } from "@/components/portfolio-preview";
import { ProofTree } from "@/components/proof-tree";
import { getSiteUrl } from "@/lib/site-url";
import { CATEGORIES, type Ship } from "@/lib/types";
import { getViewer } from "@/lib/viewer";

const exampleShips: Ship[] = Array.from({ length: 28 }, (_, index) => ({
  id: `example-${index}`,
  user_id: "example",
  body: "An illustrative ship",
  category: CATEGORIES[index % CATEGORIES.length],
  link: null,
  shipped_on: "2026-01-01",
  created_at: "2026-01-01T00:00:00Z",
}));

export default async function WelcomePage() {
  const { user } = await getViewer();
  return (
    <AppShell marketing>
      <main className="landing-page mx-auto max-w-[1180px] overflow-hidden px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-16">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Proof",
              url: getSiteUrl(),
              description: "A calm daily log for anyone making progress, one small step at a time.",
              applicationCategory: "ProductivityApplication",
              offers: [{ "@type": "Offer", price: "0", priceCurrency: "USD" }],
            }),
          }}
        />
        <section className="landing-hero relative grid items-center gap-12 pb-12 lg:min-h-[610px] lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:pb-20">
          <div className="relative z-10">
            <p className="landing-eyebrow inline-flex items-center gap-2"><span className="landing-pulse size-2 rounded-full bg-indigo-300" /> A daily log for anyone making progress</p>
            <h1 className="landing-hero-title mt-7 max-w-[650px]">The work behind<br />the win, <span className="landing-highlight italic">remembered.</span></h1>
            <p className="mt-6 max-w-[470px] text-base leading-7 text-[#b3b3c0] sm:text-lg sm:leading-8">Proof is a calm home for the work that usually goes unseen. Capture the small ships, watch your progress take shape, and share the story when you’re ready.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link className="landing-primary inline-flex min-h-[52px] items-center justify-center gap-4 rounded-full bg-[#d7d9ff] px-6 text-sm font-semibold text-[#24243c] transition-colors hover:bg-white" href={user ? "/" : "/login"}>{user ? "Go to your dashboard" : "Enter Proof"} <ArrowUpRight size={16} /></Link>
              <Link className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-white/15 px-6 text-sm font-medium text-[#e1e1e8] transition-colors hover:border-white/30 hover:bg-white/[0.04]" href="#preview">See how it works <ArrowDown size={14} /></Link>
            </div>
            <p className="mt-5 text-xs text-[#9999aa]">Free for the essentials <span className="px-2 text-white/20">·</span> No card required</p>
          </div>
          <div className="landing-hero-art relative mx-auto w-full max-w-[480px]">
            <div aria-hidden="true" className="landing-orbit landing-orbit-one" />
            <div aria-hidden="true" className="landing-orbit landing-orbit-two" />
            <div className="landing-tree-card landing-float relative">
              <div className="mb-3 flex items-center justify-between px-1 text-[10px] uppercase tracking-[0.15em] text-[#aaaac0]"><span>A living record</span><span>Illustrative example</span></div>
              <ProofTree ships={exampleShips} />
              <div className="landing-tree-note absolute -bottom-5 right-1 rounded-[15px] border border-white/15 bg-[#20202e] px-4 py-3 text-xs text-[#dadae7] shadow-xl sm:-right-5"><span className="mr-2 text-indigo-200">✳</span> Small ships add up.</div>
            </div>
          </div>
        </section>
        <section className="landing-manifesto scroll-mt-24 border-y border-white/[0.1] py-8 sm:py-10" id="about">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="landing-eyebrow">For the work in progress</p><p className="mt-3 max-w-[700px] font-serif text-[28px] leading-[1.2] text-[#dcdce7] sm:text-[37px]">The big moments matter. <span className="text-[#9090a5]">So does everything that gets you there.</span></p></div><p className="max-w-[240px] text-xs leading-6 text-[#a2a2b1]">For cooks, runners, creators, learners, and anyone working toward something that matters.</p></div>
        </section>
        <div className="mt-20 sm:mt-28"><LandingWalkthrough /></div>
        <section className="mt-20 grid gap-8 overflow-hidden rounded-[30px] border border-indigo-200/15 bg-[#15151e] p-7 sm:mt-28 sm:p-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-14 lg:p-12" aria-labelledby="landing-community-title">
          <div><p className="landing-eyebrow inline-flex items-center gap-2"><Users size={14} /> Introducing Proof Groups / Concept preview</p><h2 className="landing-section-heading mt-5" id="landing-community-title">Your own pace.<br /><em className="text-indigo-200">Your kind of people.</em></h2><p className="mt-5 max-w-md text-sm leading-7 text-[#b0b0c1]">From the kitchen to the running trail, progress feels different when you share it. Explore a first look at finding people, joining groups, and making things together.</p><Link className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#dedfff] px-5 text-sm font-semibold text-[#292940] hover:bg-white" href="/community-preview">Explore the interactive concept <ArrowUpRight size={15} /></Link><p className="mt-3 text-xs leading-5 text-muted">A fictional preview. Community features are not live yet.</p></div>
          <div className="grid gap-3 sm:grid-cols-2" aria-label="Example Proof Groups">
            {[{ name: "The Kitchen Table", label: "Cooking", Icon: ChefHat, color: "text-[#f0c8ab]" }, { name: "Dev Studio", label: "Developing", Icon: Code2, color: "text-indigo-200" }, { name: "The Running Club", label: "Running", Icon: Footprints, color: "text-[#bfdbb5]" }].map(({ name, label, Icon, color }, index) => <div className={`rounded-[20px] border border-white/[0.08] bg-[#101014] p-5 ${index === 2 ? "sm:col-span-2 sm:ml-8" : ""}`} key={name}><Icon className={color} size={20} /><p className="mt-5 text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p><p className="mt-1 text-base font-medium">{name}</p></div>)}
          </div>
        </section>
        <section className="landing-pro relative mt-20 overflow-hidden rounded-[30px] border border-indigo-200/15 p-7 sm:mt-28 sm:p-12" aria-labelledby="plans-summary">
          <div className="relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div><p className="landing-eyebrow inline-flex items-center gap-2"><Sparkles size={13} /> A little more room / Proof Pro</p><h2 className="landing-section-heading mt-5" id="plans-summary">Your work deserves<br /><em>to go further.</em></h2><p className="mt-5 max-w-md text-sm leading-7 text-[#b0b0c1]">Curate the projects you’re proud of, see the progress behind them, and share a story that feels like yours.</p><div className="mt-6 border-y border-white/10 py-4 text-xs leading-6 text-[#adadbf]">Free for the essentials. Pro is coming soon.</div><Link className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#dedfff] px-5 text-sm font-semibold text-[#292940] transition-colors hover:bg-white" href="/pricing">Explore Proof Pro <ArrowUpRight size={15} /></Link></div>
            <PortfolioPreview />
          </div>
        </section>
        <section className="mt-5 flex flex-wrap items-center justify-between gap-5 rounded-[26px] border border-white/[0.08] bg-[#111113] p-7 sm:p-9" aria-labelledby="corporate-title"><div><p className="landing-eyebrow">A new chapter / Coming soon</p><h2 className="mt-3 font-serif text-3xl" id="corporate-title">Proof Corporate.</h2><p className="mt-2 max-w-lg text-sm leading-6 text-muted">A future space for teams to recognize the work behind the work. More details to come.</p></div><Link className="inline-flex min-h-11 items-center gap-2 text-sm text-indigo-200 hover:text-white" href="/pricing#corporate">See plans <ArrowRight size={15} /></Link></section>
        <LandingFaq />
        <section className="relative mt-20 overflow-hidden rounded-[28px] border border-indigo-200/[0.12] bg-[#111119]" aria-labelledby="founder-note-title">
          <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-32 size-80 rounded-full bg-indigo-400/[0.08] blur-3xl" />
          <div className="relative grid lg:grid-cols-[0.85fr_1.15fr]">
            <div className="flex flex-col justify-between border-b border-white/[0.08] p-7 sm:p-10 lg:border-b-0 lg:border-r">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-indigo-200/75">A note from the founder</p>
                <h2 className="mt-7 max-w-xs font-serif text-4xl font-normal leading-[1.12] tracking-[-0.04em] sm:text-5xl" id="founder-note-title">Built between classes, for the long game.</h2>
              </div>
              <div className="mt-10"><span aria-hidden="true" className="block h-px w-12 bg-indigo-200/50" /><p className="mt-4 text-sm font-medium">Markens Rene</p><p className="mt-1 text-[11px] text-muted">Founder of Proof</p></div>
            </div>
            <div className="p-7 sm:p-10 lg:p-12">
              <span aria-hidden="true" className="font-serif text-5xl leading-none text-indigo-200/40">“</span>
              <p className="mt-2 text-base leading-8 text-[#d7d7e1]">
                Hello, my name is Markens. I’m 18 and a first-year student studying computer science at Wentworth Institute of Technology. I believe meaningful things are built one small, consistent step at a time—and that the work behind an idea deserves to be seen, not just the finished result.
              </p>
              <p className="mt-4 text-sm leading-7 text-muted">
                I started Proof to give builders a simple place to record what they actually shipped: the late-night fix, the first draft, the experiment that taught you something. Not another pressure-filled productivity score. Just a clear record that you showed up, room to reflect, and a way to share the journey with people who care.
              </p>
              <p className="mt-4 text-sm leading-7 text-muted">Thanks for being here and building alongside me. Small ships add up.</p>
            </div>
          </div>
        </section>
        <div className="landing-final mt-20 flex flex-col items-start justify-between gap-7 rounded-[28px] border border-white/[0.08] px-7 py-10 sm:flex-row sm:items-end sm:px-10 sm:py-12">
          <div><p className="landing-eyebrow">Whenever you&apos;re ready</p><h2 className="mt-3 font-serif text-4xl leading-[1.08] sm:text-5xl">Start with the thing<br /><em className="text-indigo-200">you did today.</em></h2><p className="mt-4 text-sm text-[#aaaab9]">No backlog. No setup. Just one ship.</p></div>
          <Link className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#d7d9ff] px-6 text-sm font-semibold text-[#24243c] hover:bg-white" href={user ? "/" : "/login"}>{user ? "Go to your dashboard" : "Enter Proof"} <ArrowRight size={15} /></Link>
        </div>
      </main>
    </AppShell>
  );
}
