import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PricingPlans } from "@/components/pricing-plans";
import { getBillingNotice, getUserSubscription, hasProAccess, needsBillingPortal } from "@/lib/billing";
import { createClient } from "@/lib/supabase/server";

type PricingSearchParams = {
  billing?: string;
  checkout?: string;
  plan?: string;
};

export default async function PricingPage({ searchParams }: { searchParams: Promise<PricingSearchParams> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const subscription = user ? await getUserSubscription(user.id) : null;
  const isPro = hasProAccess(subscription);

  return (
    <AppShell marketing>
      <main className="mx-auto max-w-[1120px] px-5 py-12 sm:px-8 sm:py-16">
        <header className="mx-auto max-w-[650px] text-center">
          <p className="landing-eyebrow">A place for your work / Plans</p>
          <h1 className="mt-4 font-serif text-[42px] leading-[1.08] sm:text-6xl">Build at your pace.<br /><em className="text-indigo-200">Share on your terms.</em></h1>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-6 text-muted">The habit stays yours. Pro gives your work a little more room to travel.</p>
        </header>
        <PricingPlans
          billingNotice={getBillingNotice(subscription)}
          billingState={params.billing}
          hasBilling={needsBillingPortal(subscription)}
          isPro={isPro}
          signedIn={Boolean(user)}
        />
        <section className="mx-auto mt-5 max-w-[1040px] rounded-[26px] border border-indigo-200/15 bg-[#16161e] p-6 sm:p-8" aria-labelledby="corporate-plan-title" id="corporate">
          <div className="flex flex-wrap items-center justify-between gap-6"><div><p className="landing-eyebrow">For teams / Coming soon</p><h2 className="mt-3 font-serif text-3xl" id="corporate-plan-title">Proof Corporate.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted">A future home for teams to recognize progress together. Features and pricing haven&apos;t been announced.</p></div><span className="rounded-full border border-white/10 px-4 py-2 text-xs text-[#bcbccc]">More details to come</span></div>
        </section>
        <p className="mx-auto mt-4 max-w-[1040px] text-xs leading-5 text-muted">Community is in concept preview: joining designated groups is planned for Free, and creating custom groups is planned for Pro. <Link className="text-indigo-200 hover:text-white" href="/community-preview">Explore the concept <ArrowRight className="inline" size={13} /></Link></p>
        <section className="mx-auto mt-8 max-w-[900px] rounded-card border border-white/[0.08] bg-surface p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div><h2 className="text-sm font-medium">No pressure to upgrade.</h2><p className="mt-1 text-xs text-muted">Proof is useful on day one. Pro is here for when you want more.</p></div>
            <Link className="inline-flex min-h-11 items-center gap-2 text-xs text-muted transition-colors hover:text-foreground" href="/"><span>{user ? "Back to your log" : "Back to Proof"}</span><ArrowRight size={14} /></Link>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
