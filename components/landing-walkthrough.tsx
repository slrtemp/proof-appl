import { LandingSpotlight, ScrollSection } from "@/components/landing-motion";
import { buildWeeklyRecap, recapHighlight } from "@/lib/recap";

const steps = [
  { title: "Log a ship.", description: "Give the small things you finish a place to land." },
  { title: "Watch your tree grow.", description: "Every ship adds a leaf to your Proof tree." },
  { title: "See your week on Sunday.", description: "Your recap is ready in Proof. Optional emails arrive Sunday or Monday and skip quiet weeks." },
];

const exampleRecap = buildWeeklyRecap([
  { shipped_on: "2026-01-05", category: "Code" },
  { shipped_on: "2026-01-07", category: "Code" },
  { shipped_on: "2026-01-09", category: "Design" },
], [], { endDate: "2026-01-10", timeZone: "UTC" });

export function LandingWalkthrough() {
  return (
    <section aria-labelledby="walkthrough-title" className="landing-capture" id="preview">
      <span aria-hidden="true" className="landing-about-anchor" id="about" />
      <ScrollSection>
        <div className="landing-section-intro">
          <p className="landing-eyebrow">How it works</p>
          <h2 className="landing-section-heading" id="walkthrough-title">Small steps.<br /><em>A bigger picture.</em></h2>
        </div>
        <div className="landing-steps-layout">
          <ol className="landing-steps-list">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true" className="landing-step-number">0{index + 1}</span>
                <div><h3>{step.title}</h3><p>{step.description}</p></div>
              </li>
            ))}
          </ol>
          <LandingSpotlight className="landing-recap-example">
            <div className="landing-figure-header"><span>YOUR WEEKLY RECAP</span><span>EXAMPLE</span></div>
            <div className="landing-recap-example-content">
              <p>{recapHighlight(exampleRecap)}</p>
              <p>{exampleRecap.total} ships · {exampleRecap.activeDays} active days</p>
              <div>{exampleRecap.byCategory.map((entry) => <span key={entry.category}>{entry.category} {entry.count}</span>)}</div>
              <p>What are you shipping next?</p>
            </div>
          </LandingSpotlight>
        </div>
      </ScrollSection>
    </section>
  );
}
