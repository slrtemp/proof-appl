"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, BarChart3, Check, FileDown, Palette, Sparkles, Star, TreePine } from "lucide-react";

import { PortalButton } from "@/components/billing-button";
import { ProWaitlist } from "@/components/pro-waitlist";
import { Button } from "@/components/ui/button";

const proFeatures = [
  { icon: <Star size={16} />, title: "Put your best work first", description: "Feature projects on your public profile and choose a presentation style for each story." },
  { icon: <FileDown size={16} />, title: "Take your story with you", description: "Print a project and its updates or save them as a PDF portfolio." },
  { icon: <BarChart3 size={16} />, title: "See the bigger picture", description: "Explore 30, 90, and 365-day trends, your work lanes and shipping rhythm, and export your history." },
  { icon: <TreePine size={16} />, title: "Understand your growth", description: "Explore your monthly canopy report, milestones, and builder progress." },
  { icon: <Palette size={16} />, title: "Share it your way", description: "Choose more share-card themes and optionally remove Proof branding." },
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

      <div className="mx-auto mt-10 grid max-w-[900px] gap-4 md:grid-cols-[0.8fr_1.2fr] md:items-start">
        <section className="rounded-card border border-white/[0.08] bg-surface p-6 sm:p-7 md:mt-8">
          <p className="text-sm font-medium">Free</p>
          <p className="mt-5 text-4xl font-semibold tracking-[-0.07em]">$0<span className="ml-1 text-sm font-normal tracking-normal text-muted">/ forever</span></p>
          <p className="mt-2 text-xs text-muted">For your next small step.</p>
          {signedIn && !isPro
            ? <Button className="mt-6 w-full" disabled variant="secondary">{hasBilling ? "Billing issue" : "Current plan"}</Button>
            : isPro
              ? <p className="mt-6 min-h-11 py-3 text-center text-xs text-muted">Free essentials are always included.</p>
              : <Link className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-control border border-white/[0.1] text-sm font-medium transition-colors hover:bg-white/[0.04]" href="/login">Start free</Link>}
          <ul className="mt-7 space-y-3 text-xs text-muted">{["Daily shipping log", "Private projects and updates", "Public project stories", "Growing Proof tree", "Public profile", "Share cards"].map((feature) => <li className="flex items-center gap-2.5" key={feature}><Check className="text-foreground" size={14} />{feature}</li>)}</ul>
        </section>

        <section className="relative overflow-hidden rounded-card border border-indigo-200/20 bg-[#15151d] p-6 sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-indigo-400/10 blur-3xl" />
          <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3"><p className="inline-flex items-center gap-2 text-sm font-medium"><Sparkles size={15} className="text-indigo-200" /> Proof Pro</p><span className="rounded-full border border-indigo-200/15 bg-indigo-200/[0.06] px-2.5 py-1 text-[10px] font-medium text-indigo-100/80">FOR THE LONG GAME</span></div>
          <h2 className="mt-6 max-w-sm text-3xl font-medium leading-[1.1] tracking-[-0.05em]">Make the work you do open doors.</h2>
          <p className="mt-3 max-w-sm text-xs leading-6 text-muted">Go beyond a daily log. Shape your work into a story you can share, and see how far you&apos;ve come.</p>
          <div className="mt-6 rounded-control border border-white/[0.09] bg-black/20 p-4" aria-label="Illustrative project portfolio">
            <div className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.12em] text-indigo-200/70"><span>Project story</span><span>Featured <ArrowUpRight className="inline" size={12} /></span></div>
            <p className="mt-4 text-lg font-medium">The idea. The work. The outcome.</p>
            <div className="mt-4 flex flex-wrap gap-2 text-[10px] text-muted"><span className="rounded-full border border-white/10 px-2.5 py-1">Your updates</span><span className="rounded-full border border-white/10 px-2.5 py-1">Your presentation</span><span className="rounded-full border border-white/10 px-2.5 py-1">Your portfolio</span></div>
          </div>
          <p className="mt-6 text-xs text-muted">{isPro ? "Pro is active on your account." : hasBilling ? "Manage your existing subscription." : "Coming soon. Pricing isn’t final yet."}</p>
          <div className="mt-3">
            {hasBilling ? <PortalButton /> : isPro ? <Button className="w-full" disabled variant="secondary">Pro active</Button> : <ProWaitlist />}
          </div>
          {!isPro && !hasBilling && <p className="mt-2 text-center text-[10px] text-muted">Join the waitlist and we’ll email you once when Pro opens.</p>}
          <ul className="mt-7 space-y-5 border-t border-white/[0.08] pt-6 text-xs text-muted">{proFeatures.map((feature) => <li className="flex items-start gap-3" key={feature.title}><span className="mt-0.5 text-indigo-200/80">{feature.icon}</span><span><span className="font-medium text-foreground">{feature.title}</span><span className="mt-1 block leading-5">{feature.description}</span></span></li>)}</ul>
          </div>
        </section>
      </div>
    </>
  );
}
