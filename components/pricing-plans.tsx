"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, Check, Layers3, Sparkles } from "lucide-react";

import { PortalButton } from "@/components/billing-button";
import { PortfolioPreview } from "@/components/portfolio-preview";
import { ProWaitlist } from "@/components/pro-waitlist";
import { Button } from "@/components/ui/button";

const proFeatures = [
  { icon: <Layers3 size={17} />, title: "A portfolio with a point of view", description: "Choose and arrange published projects in a shareable selection. Feature your best work, style project stories, and print them as PDFs." },
  { icon: <BarChart3 size={17} />, title: "A clearer view of your progress", description: "Compare project updates and shipping trends over time, explore your monthly canopy report, and export your history." },
  { icon: <Sparkles size={17} />, title: "A more personal way to share", description: "Make share cards your own with more themes and the option to remove Proof branding." },
];

export function PricingPlans({
  signedIn,
  isPro,
  billingState,
  billingNotice,
  hasBilling,
}: {
  signedIn: boolean;
  isPro: boolean;
  billingState?: string;
  billingNotice?: string | null;
  hasBilling: boolean;
}) {
  const [refreshAttempts, setRefreshAttempts] = useState(0);
  const router = useRouter();

  useEffect(() => {
    if (billingState !== "success" || isPro || refreshAttempts >= 5) return;
    const timer = window.setTimeout(() => {
      setRefreshAttempts((attempts) => attempts + 1);
      router.refresh();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [billingState, isPro, refreshAttempts, router]);

  return (
    <>
      {billingState === "cancelled" && <p className="mx-auto mt-6 max-w-xl rounded-control border border-white/[0.08] bg-surface p-3 text-center text-xs text-muted" role="status">Checkout was cancelled. Your free account is still here when you need it.</p>}
      {billingState === "success" && (
        <p className="mx-auto mt-6 max-w-xl rounded-control border border-white/[0.08] bg-surface p-3 text-center text-xs text-muted" role="status">
          {isPro ? "Welcome to Proof Pro. Your plan is active." : refreshAttempts < 5 ? "Payment received. We’re confirming your Pro access…" : "Payment was received. Your plan is still syncing; refresh in a moment or contact support if it does not update."}
        </p>
      )}
      {billingNotice && <p className="mx-auto mt-4 max-w-xl rounded-control border border-amber-200/10 bg-amber-200/[0.04] p-3 text-center text-xs leading-5 text-muted" role="status">{billingNotice}</p>}

      <div className="mx-auto mt-10 max-w-[1040px]">
        <section className="landing-pro relative overflow-hidden rounded-[30px] border border-indigo-200/20 p-6 sm:p-10 lg:p-12" aria-labelledby="pro-plan-title">
          <div className="relative grid items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
            <div>
              <p className="landing-eyebrow inline-flex items-center gap-2"><Sparkles size={15} /> Proof Pro / For the long game</p>
              <h2 className="mt-6 max-w-lg font-serif text-[43px] font-normal leading-[1.04] tracking-[-0.045em] sm:text-[62px]" id="pro-plan-title">Give your work<br /><em className="text-indigo-200">a longer life.</em></h2>
              <p className="mt-5 max-w-sm text-sm leading-7 text-[#b4b4c3]">A thoughtful portfolio and a clearer perspective on your progress. Nothing more to keep up with.</p>
              <p className="mt-7 text-xs text-[#b5b5c5]">{isPro ? "Pro is active on your account." : hasBilling ? "Manage your existing subscription." : "Coming soon. Pricing isn’t final yet."}</p>
              <div className="mt-3 max-w-md">{hasBilling ? <PortalButton /> : isPro ? <Button className="w-full" disabled variant="secondary">Pro active</Button> : <ProWaitlist />}</div>
              {!isPro && !hasBilling && <p className="mt-3 text-[11px] leading-5 text-[#aaaabd]">Join the waitlist and we’ll email you once when Pro opens.</p>}
            </div>
            <PortfolioPreview />
          </div>
          <ul className="relative mt-14 grid gap-6 border-t border-white/10 pt-8 md:grid-cols-3">{proFeatures.map((feature) => <li className="flex gap-3" key={feature.title}><span className="mt-0.5 text-indigo-200/80">{feature.icon}</span><span><span className="text-sm font-medium text-foreground">{feature.title}</span><span className="mt-2 block text-xs leading-6 text-[#aaaaba]">{feature.description}</span></span></li>)}</ul>
        </section>
        <section className="mt-5 rounded-[26px] border border-white/[0.08] bg-[#111113] p-6 sm:p-8" aria-labelledby="free-plan-title">
          <div className="grid gap-8 md:grid-cols-[0.8fr_1fr_auto] md:items-center">
            <div><p className="landing-eyebrow">The essentials / Always yours</p><h2 className="mt-3 text-2xl font-medium" id="free-plan-title">Proof Free <span className="ml-2 text-sm font-normal text-muted">$0 / forever</span></h2><p className="mt-2 text-xs leading-5 text-muted">Everything you need to begin.</p></div>
            <ul className="grid gap-x-4 gap-y-3 text-xs text-[#aaaab7] sm:grid-cols-2">{["Daily shipping log", "Private projects and updates", "Public project stories", "Growing Proof tree", "Public profile", "Share cards"].map((feature) => <li className="flex items-center gap-2" key={feature}><Check className="shrink-0 text-indigo-200" size={14} />{feature}</li>)}</ul>
            {signedIn && !isPro
              ? <Button disabled variant="secondary">{hasBilling ? "Billing issue" : "Current plan"}</Button>
              : isPro
                ? <p className="text-xs text-muted">Free essentials are always included.</p>
                : <Link className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm font-medium transition-colors hover:bg-white/[0.04]" href="/login">Start free</Link>}
          </div>
        </section>
      </div>
    </>
  );
}
