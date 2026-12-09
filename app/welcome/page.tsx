import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Code2, Palette, Rocket, Sparkles, Users } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { LandingFaq } from "@/components/landing-faq";
import { LandingHeroFrame, LandingReveal, LandingSpotlight } from "@/components/landing-motion";
import { LandingWalkthrough } from "@/components/landing-walkthrough";
import { ProofMark } from "@/components/proof-mark";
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

type EarlyBuilder = { name: string; quote: string };
const earlyBuilders: EarlyBuilder[] = [];

function EarlyBuilders({ builders }: { builders: EarlyBuilder[] }) {
  if (builders.length === 0) return null;

  return (
    <section className="mt-20 sm:mt-28" aria-labelledby="early-builders-title">
      <p className="landing-eyebrow">The people behind the work</p>
      <h2 className="landing-section-heading mt-3" id="early-builders-title">Early builders.</h2>
      <div className="mt-7 grid gap-3 md:grid-cols-3">
        {builders.slice(0, 3).map((builder) => (
          <figure className="rounded-[20px] border border-white/[0.08] bg-[#15151e] p-6" key={builder.name}>
            <blockquote className="text-sm leading-7 text-[#d7d7e1]">{builder.quote}</blockquote>
            <figcaption className="mt-4 text-xs text-muted">{builder.name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default async function WelcomePage() {
  const { user } = await getViewer();
  return (
    <AppShell marketing landingCta>
      <main className="landing-page mx-auto w-full max-w-[1180px] px-5 pb-20 sm:px-8 sm:pb-28">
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
            <h1 className="landing-hero-title" id="landing-title">The work behind<br className="landing-title-break" />{" "}the win, <span className="landing-highlight">remembered.</span></h1>
            <p className="landing-hero-description">Proof is a daily log for everything you ship, not just code, with a visual tree that grows as you go—no streaks, no pressure.</p>
            <div className="landing-hero-actions">
              <div className="landing-primary-wrap">
                <Link className="landing-primary" href={user ? "/" : "/login"}>{user ? "Go to your dashboard" : "Start your log (free)"} <ArrowUpRight aria-hidden="true" size={16} /></Link>
                {!user && <p className="landing-cta-note">Free today. No credit card.</p>}
              </div>
              <Link className="landing-secondary" href="#preview">See how it works <ArrowDown aria-hidden="true" size={14} /></Link>
            </div>
          </LandingReveal>
          <LandingReveal className="landing-hero-visual" delay={0.1}>
            <LandingHeroFrame>
              <div className="landing-tree-window">
                <div className="landing-window-bar" aria-hidden="true"><span className="landing-window-dot" /><span className="landing-window-dot" /><span className="landing-window-dot" /><span>proof / your living record</span></div>
                <ProofTree animateCounter animateLeaves ships={exampleShips} />
              </div>
            </LandingHeroFrame>
          </LandingReveal>
        </section>

        <LandingReveal className="landing-section">
          <section className="landing-hero-manifesto" id="about" aria-label="For the work in progress">
            <p className="landing-eyebrow">For the work in progress</p>
            <p className="landing-manifesto-title">The big moments matter. <span>So does everything that gets you there.</span></p>
            <p className="landing-manifesto-audience">For builders who want a record of what they actually shipped.</p>
          </section>
        </LandingReveal>

        <LandingWalkthrough />

        <LandingReveal className="landing-section">
          <section aria-labelledby="why-proof-title" className="landing-why">
            <div className="landing-section-intro">
              <p className="landing-eyebrow">Made for the whole journey</p>
              <h2 className="landing-section-heading" id="why-proof-title">Why not just use<br /><em>Notes or GitHub?</em></h2>
            </div>
            <ul className="landing-bento landing-why-grid">
              {["Captures all your work, not just code", "Visual tree that grows with each ship", "Share a public profile when you’re ready"].map((item, index) => (
                <li key={item}>
                  <LandingReveal className="landing-bento-reveal" delay={index * 0.08}>
                    <LandingSpotlight className="landing-bento-card landing-why-card">
                      <div className="landing-why-card-top">
                        <span className="landing-card-index">0{index + 1}</span>
                        <span className="landing-card-rule" />
                      </div>
                      {index === 0 && (
                        <div aria-hidden="true" className="landing-why-art">
                          <div className="landing-category-pills">
                            {CATEGORIES.map((category) => (
                              <span className={`landing-category-chip landing-category-${category.toLowerCase()}`} key={category}>{category}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {index === 1 && (
                        <div aria-hidden="true" className="landing-why-art">
                          <svg className="landing-tree-sketch" viewBox="0 0 220 70" fill="none">
                            <path d="M16 54C50 54 63 43 84 39C112 33 126 36 145 22C162 10 178 14 204 10" stroke="var(--landing-hairline)" strokeWidth="1.5" />
                            <circle cx="16" cy="54" r="4" fill="var(--proof-leaf-code)" />
                            <circle cx="84" cy="39" r="4" fill="var(--proof-leaf-design)" />
                            <circle cx="145" cy="22" r="4" fill="var(--proof-leaf-marketing)" />
                            <circle cx="204" cy="10" r="4" fill="var(--proof-leaf-launch)" />
                          </svg>
                        </div>
                      )}
                      {index === 2 && (
                        <div aria-hidden="true" className="landing-why-art">
                          <div className="landing-profile-preview">
                            <div className="landing-profile-heading">
                              <ProofMark className="landing-profile-mark" />
                              <span className="landing-profile-label">Proof profile</span>
                              <ArrowUpRight size={14} />
                            </div>
                            <div className="landing-profile-lines"><span /><span /></div>
                          </div>
                        </div>
                      )}
                      <p>{item}</p>
                    </LandingSpotlight>
                  </LandingReveal>
                </li>
              ))}
            </ul>
            <p className="landing-privacy-note">Only ships on a public profile are visible. Manage profile visibility in Settings.</p>
          </section>
        </LandingReveal>

        <LandingReveal className="landing-section">
          <section aria-labelledby="landing-community-title" className="landing-community">
            <div className="landing-community-copy">
              <p className="landing-eyebrow"><Users aria-hidden="true" size={14} /> Introducing Proof Groups</p>
              <h2 className="landing-section-heading" id="landing-community-title">Your own pace.<br /><em>Your kind of people.</em></h2>
              <p className="landing-section-description">Find developers, designers, indie makers, and students building projects. Share progress and make things together.</p>
              <Link className="landing-primary landing-community-link" href="/community">Explore the community <ArrowUpRight aria-hidden="true" size={15} /></Link>
              <p className="landing-cta-note">Sign in to find your people and join a group.</p>
            </div>
            <div className="landing-community-examples">
              <p className="landing-eyebrow">Illustrative group ideas</p>
              <div className="landing-bento landing-community-grid">
                {[{ name: "Dev Studio", label: "Code", Icon: Code2, color: "landing-group-code" }, { name: "Design Lab", label: "Design", Icon: Palette, color: "landing-group-design" }, { name: "Launch Circle", label: "Launch", Icon: Rocket, color: "landing-group-launch" }].map(({ name, label, Icon, color }, index) => (
                  <LandingReveal className={`landing-group-reveal${index === 2 ? " landing-group-wide" : ""}`} delay={index * 0.08} key={name}>
                    <LandingSpotlight className="landing-bento-card landing-group-card">
                      <Icon aria-hidden="true" className={color} size={20} />
                      <span className="landing-group-category">{label}</span>
                      <span className="landing-group-name">{name}</span>
                    </LandingSpotlight>
                  </LandingReveal>
                ))}
              </div>
            </div>
          </section>
        </LandingReveal>

        <EarlyBuilders builders={earlyBuilders} />

        <LandingReveal className="landing-section">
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
        </LandingReveal>

        <LandingReveal className="landing-section">
          <section aria-labelledby="corporate-title" className="landing-corporate">
            <div>
              <p className="landing-eyebrow">A new chapter / Coming soon</p>
              <h2 id="corporate-title">Proof Corporate.</h2>
              <p>A future space for teams to recognize the work behind the work. More details to come.</p>
            </div>
            <Link href="/pricing">Join the Pro waitlist <ArrowRight aria-hidden="true" size={15} /></Link>
          </section>
        </LandingReveal>

        <LandingReveal className="landing-section"><LandingFaq /></LandingReveal>

        <LandingReveal className="landing-section">
          <section aria-labelledby="founder-note-title" className="landing-founder">
            <p className="landing-eyebrow">A note from the founder</p>
            <h2 id="founder-note-title">Built between classes, for the long game.</h2>
            <p className="landing-founder-lead">Hello, my name is Markens. I’m 18 and a first-year student studying computer science at Wentworth Institute of Technology. I believe meaningful things are built one small, consistent step at a time—and that the work behind an idea deserves to be seen, not just the finished result.</p>
            <p>I started Proof to give builders a simple place to record what they actually shipped: the late-night fix, the first draft, the experiment that taught you something. Not another pressure-filled productivity score. Just a clear record that you showed up, room to reflect, and a way to share the journey with people who care.</p>
            <p>Thanks for being here and building alongside me. Small ships add up.</p>
            <div className="landing-founder-signature"><span aria-hidden="true" /><strong>Markens Rene</strong><span>Founder of Proof</span></div>
          </section>
        </LandingReveal>

        <LandingReveal className="landing-section">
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
        </LandingReveal>
      </main>
    </AppShell>
  );
}
