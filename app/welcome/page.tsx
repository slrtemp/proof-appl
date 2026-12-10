import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Sparkles, Users } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { LandingFaq } from "@/components/landing-faq";
import { FounderNote, LandingHeadline, LandingHeroFrame, LandingMobileScrollOptimization, LandingReveal, LandingSpotlight, ScrollSection } from "@/components/landing-motion";
import { LandingSandbox } from "@/components/landing-sandbox";
import { LandingWalkthrough } from "@/components/landing-walkthrough";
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

type EarlyBuilder = { name: string; role: string; quote: string };
const earlyBuilders: EarlyBuilder[] = [];

function EarlyBuilders({ builders }: { builders: EarlyBuilder[] }) {
  if (builders.length === 0) return null;

  return (
    <ScrollSection className="landing-quotes"><section aria-labelledby="early-builders-title">
      <p className="landing-eyebrow">The people behind the work</p>
      <h2 className="landing-section-heading mt-3" id="early-builders-title">Early builders.</h2>
      <div className="landing-quotes-grid">
        {builders.slice(0, 3).map((builder, index) => (
          <LandingReveal delay={index * 0.06} key={builder.name}>
          <figure key={builder.name}>
            <blockquote>{builder.quote}</blockquote>
            <figcaption><span>{builder.name}</span><span>{builder.role}</span></figcaption>
          </figure>
          </LandingReveal>
        ))}
      </div>
    </section></ScrollSection>
  );
}

export default async function WelcomePage() {
  const { user } = await getViewer();
  return (
    <AppShell marketing landingCta>
      <main className="landing-page mx-auto w-full max-w-[1180px] px-5 pb-20 sm:px-8 sm:pb-28">
        <LandingMobileScrollOptimization />
        <div aria-hidden="true" className="landing-atmosphere">
          <div className="landing-smoke landing-smoke-violet" />
          <div className="landing-smoke landing-smoke-indigo" />
          <div className="landing-smoke landing-smoke-magenta" />
          <svg className="landing-grain" width="100%" height="100%">
            <filter id="landing-noise"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch" /></filter>
            <rect width="100%" height="100%" filter="url(#landing-noise)" />
          </svg>
          <div className="landing-vignette" />
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Proof",
              url: getSiteUrl(),
              description: "A calm daily log for builders to record what they ship and see their progress grow.",
              applicationCategory: "ProductivityApplication",
              offers: [{ "@type": "Offer", price: "0", priceCurrency: "USD" }],
            }),
          }}
        />
        <section className="landing-hero" aria-labelledby="landing-title">
          <LandingReveal className="landing-hero-copy">
            <Link className="landing-hero-badge" href="/pricing">Pro is coming soon <ArrowUpRight aria-hidden="true" size={13} /></Link>
            <p className="landing-eyebrow"><span className="landing-pulse" /> A daily log for builders</p>
            <LandingHeadline />
            <p className="landing-hero-description">Proof is a daily log for everything you ship, not just code, with a visual tree that grows as you go—no streaks, no pressure.</p>
            <div className="landing-hero-actions">
              <div className="landing-primary-wrap">
                <Link className="landing-primary landing-hero-cta" href={user ? "/" : "/login"}>{user ? "Go to your dashboard" : "Start your log (free)"} <ArrowUpRight aria-hidden="true" size={16} /></Link>
                {!user && <p className="landing-cta-note">Free today. No credit card.</p>}
              </div>
              <Link className="landing-secondary" href="#preview">See how it works <ArrowDown aria-hidden="true" size={14} /></Link>
            </div>
          </LandingReveal>
          <ScrollSection className="landing-hero-preview">
            <LandingHeroFrame>
              <LandingSandbox exampleShips={exampleShips} signedIn={Boolean(user)} />
            </LandingHeroFrame>
          </ScrollSection>
        </section>

        <div className="landing-builder-strip" aria-label="Built for makers">
          <span>Built for people who make things</span>
          <span>Developers</span><span>Designers</span><span>Students</span><span>Indie makers</span><span>Founders</span>
        </div>

        <ScrollSection className="landing-section">
          <section className="landing-hero-manifesto" id="about" aria-label="For the work in progress">
            <p className="landing-eyebrow">For the work in progress</p>
            <p className="landing-manifesto-title">The big moments matter. <span>So does everything that gets you there.</span></p>
            <p className="landing-manifesto-audience">For builders who want a record of what they actually shipped.</p>
          </section>
        </ScrollSection>

        <LandingWalkthrough ships={exampleShips} />

        <ScrollSection className="landing-section">
          <section aria-labelledby="why-proof-title" className="landing-why">
            <div className="landing-section-intro">
              <p className="landing-eyebrow">Made for the whole journey</p>
              <h2 className="landing-section-heading" id="why-proof-title">Why not just use<br /><em>Notes or GitHub?</em></h2>
            </div>
            <div className="landing-pillars">
              <LandingReveal className="landing-bento-reveal">
              <LandingSpotlight className="landing-pillar">
                <div className="landing-pillar-top"><span>01 / CAPTURE</span><kbd>LOG</kbd></div>
                <h3>All your work, not just code.</h3>
                <p>A finished draft. A tricky fix. A new idea. Give the work a place to land.</p>
                <div className="landing-category-pills">{CATEGORIES.map((category) => <span className={`landing-category-chip landing-category-${category.toLowerCase()}`} key={category}>{category}</span>)}</div>
              </LandingSpotlight>
              </LandingReveal>
              <LandingReveal className="landing-bento-reveal" delay={0.06}>
              <LandingSpotlight className="landing-pillar">
                <div className="landing-pillar-top"><span>02 / PROFILE</span><kbd>SHARE</kbd></div>
                <h3>A visual record that grows with you.</h3>
                <p>Every ship adds a leaf. Share a public profile when you’re ready.</p>
                <Link href={user ? "/profile" : "/login"}>Your Proof profile <ArrowUpRight aria-hidden="true" size={14} /></Link>
              </LandingSpotlight>
              </LandingReveal>
              <LandingReveal className="landing-bento-reveal" delay={0.12}>
              <LandingSpotlight className="landing-pillar">
                <div className="landing-pillar-top"><span>03 / GROUPS</span><kbd>TOGETHER</kbd></div>
                <h3>Your own pace. Your kind of people.</h3>
                <p>Find developers, designers, indie makers, and students building projects. Share progress and make things together.</p>
                <Link href="/community"><Users aria-hidden="true" size={14} /> Explore the community <ArrowUpRight aria-hidden="true" size={14} /></Link>
              </LandingSpotlight>
              </LandingReveal>
            </div>
            <p className="landing-privacy-note">Only ships on a public profile are visible. Manage profile visibility in Settings.</p>
            <p className="landing-privacy-note">Sign in to find your people and join a group.</p>
          </section>
        </ScrollSection>

        <ScrollSection className="landing-section">
          <section aria-labelledby="plans-summary" className="landing-pro">
            <div className="landing-pro-copy">
              <p className="landing-eyebrow"><Sparkles aria-hidden="true" size={13} /> A little more room / Proof Pro</p>
              <h2 className="landing-section-heading" id="plans-summary">Your work deserves<br /><em>to go further.</em></h2>
              <p className="landing-section-description">Curate the projects you’re proud of, see the progress behind them, and share a story that feels like yours.</p>
              <div className="landing-pro-note">Free for the essentials. Pro is coming soon.</div>
              <Link className="landing-primary" href="/pricing">Explore Proof Pro <ArrowUpRight aria-hidden="true" size={15} /></Link>
            </div>
            <LandingSpotlight className="landing-pro-visual">
              <p className="landing-eyebrow">A place for your projects</p>
              <p className="landing-pro-title">From first idea<br /><em>to finished work.</em></p>
              <p className="landing-pro-description">Bring your project&apos;s updates together and show the work behind what you built.</p>
            </LandingSpotlight>
          </section>
        </ScrollSection>

        <ScrollSection className="landing-section">
          <section aria-labelledby="corporate-title" className="landing-corporate">
            <div>
              <p className="landing-eyebrow">A new chapter / Coming soon</p>
              <h2 id="corporate-title">Proof Corporate.</h2>
              <p>A future space for teams to recognize the work behind the work. More details to come.</p>
            </div>
            <Link href="/pricing">Join the Pro waitlist <ArrowRight aria-hidden="true" size={15} /></Link>
          </section>
        </ScrollSection>

        <EarlyBuilders builders={earlyBuilders} />
        <ScrollSection className="landing-section"><LandingFaq /></ScrollSection>

        <ScrollSection className="landing-section">
          <FounderNote>
            <p className="landing-eyebrow">A note from the founder</p>
            <h2 id="founder-note-title">Built between classes, for the long game.</h2>
            <p className="landing-founder-lead">Hello, my name is Markens. I’m 18 and a first-year student studying computer science at Wentworth Institute of Technology. I believe meaningful things are built one small, consistent step at a time—and that the work behind an idea deserves to be seen, not just the finished result.</p>
            <p>I started Proof to give builders a simple place to record what they actually shipped: the late-night fix, the first draft, the experiment that taught you something. Not another pressure-filled productivity score. Just a clear record that you showed up, room to reflect, and a way to share the journey with people who care.</p>
            <p>Thanks for being here and building alongside me. Small ships add up.</p>
          </FounderNote>
        </ScrollSection>

        <ScrollSection className="landing-section">
          <section className="landing-final" aria-labelledby="landing-final-title">
            <div>
              <p className="landing-eyebrow">Whenever you&apos;re ready</p>
              <h2 id="landing-final-title">Start with the thing<br /><em>you did today.</em></h2>
              <p>No backlog. No setup. Just one ship.</p>
            </div>
            <div className="landing-final-action">
              <Link className="landing-primary" href={user ? "/" : "/login"}>{user ? "Go to your dashboard" : "Start your log (free)"} <ArrowRight aria-hidden="true" size={15} /></Link>
              {!user && <p className="landing-cta-note">Free today. No credit card.</p>}
            </div>
          </section>
        </ScrollSection>
      </main>
    </AppShell>
  );
}
