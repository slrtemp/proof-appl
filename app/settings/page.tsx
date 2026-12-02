import Link from "next/link";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { SettingsForm } from "@/components/settings-form";
import { createClient } from "@/lib/supabase/server";
import { getBillingNotice, getUserSubscription, hasProAccess, needsBillingPortal } from "@/lib/billing";
import { ReminderSettings } from "@/components/reminder-settings";

export default async function SettingsPage() {
  const supabase = await createClient();
  if (!supabase) redirect("/login?error=auth-not-configured");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id,username,full_name,tagline,bio,location,website,avatar_url,is_public")
    .eq("id", user.id)
    .single();
  if (error) {
    console.error("Could not load Proof account settings.", error);
    throw new Error("Could not load account settings.");
  }
  const subscription = await getUserSubscription(user.id);
  const { data: reminder, error: reminderError } = await supabase
    .from("account_reminders")
    .select("enabled,recap_enabled,goal")
    .eq("user_id", user.id)
    .maybeSingle();
  if (reminderError) {
    console.error("Could not load Proof reminder preferences.", reminderError);
    throw new Error("Could not load reminder preferences.");
  }

  return (
    <AppShell>
      <main className="proof-page-enter mx-auto max-w-[1050px] px-5 py-10 sm:px-8 sm:py-14">
        <SettingsHeading />
        <SettingsForm initial={{ id: profile.id, username: profile.username, fullName: profile.full_name, tagline: profile.tagline ?? "", bio: profile.bio ?? "", location: profile.location ?? "", website: profile.website ?? "", avatarUrl: profile.avatar_url, email: user.email ?? "", isPro: hasProAccess(subscription), isPublic: profile.is_public, hasBilling: needsBillingPortal(subscription), billingNotice: getBillingNotice(subscription) }} />
        <ReminderSettings initialEnabled={reminder?.enabled ?? false} initialGoal={reminder?.goal ?? ""} initialRecapEnabled={reminder?.recap_enabled ?? false} />
        <section className="mt-8 border-t border-white/[0.08] pt-6" id="trails">
          <h3 className="text-sm font-medium">Trails and embed</h3>
          <p className="mt-1 text-xs leading-5 text-muted">Group ships into project trails and add your activity map to a README or website.</p>
          <Link className="mt-3 inline-flex min-h-11 items-center rounded-control border border-white/[0.1] px-3 text-xs font-medium text-muted hover:text-foreground" href="/settings/trails">Open trails and embed</Link>
        </section>
      </main>
    </AppShell>
  );
}

function SettingsHeading() {
  return <header className="proof-panel mb-8 rounded-[24px] border border-indigo-200/[0.12] p-6 sm:p-8">
    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-200/70">Your space / Settings</p>
    <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
      <div><h1 className="text-4xl font-semibold tracking-[-0.06em] sm:text-5xl">Make Proof yours.</h1><p className="mt-3 max-w-lg text-sm leading-6 text-muted">Your profile, your rhythm, and the way you share your work. All in one place.</p></div>
      <span className="text-xs text-muted">Made for the work in progress <span aria-hidden="true" className="ml-1 text-indigo-200">✳</span></span>
    </div>
    <nav aria-label="Settings sections" className="mt-7 flex flex-wrap gap-x-6 gap-y-1 border-t border-white/[0.08] pt-3 text-xs">
      <a className="inline-flex min-h-10 items-center text-muted hover:text-foreground" href="#profile">Profile</a>
      <a className="inline-flex min-h-10 items-center text-muted hover:text-foreground" href="#plan">Plan &amp; billing</a>
      <a className="inline-flex min-h-10 items-center text-muted hover:text-foreground" href="#rhythm">Goals &amp; reminders</a>
      <a className="inline-flex min-h-10 items-center text-muted hover:text-foreground" href="#trails">Trails &amp; embed</a>
    </nav>
  </header>;
}
