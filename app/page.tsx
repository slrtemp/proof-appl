import WelcomePage from "@/app/welcome/page";
import { AppShell } from "@/components/app-shell";
import { Dashboard } from "@/components/dashboard";
import { getViewer } from "@/lib/viewer";
import { getBillingNotice, hasProAccess, needsBillingPortal, type SubscriptionRecord } from "@/lib/billing";
import type { Profile, Ship } from "@/lib/types";
import type { Project } from "@/lib/projects";
import { getDateKey } from "@/lib/dates";
import { lastCompletedWeekEnd } from "@/lib/recap";
import { shiftDate } from "@/lib/streaks";

export default async function HomePage() {
  const { client: supabase, user } = await getViewer();
  if (!supabase || !user) return <WelcomePage />;

  const [
    { data: profile, error: profileError },
    { data: ships, error: shipsError },
    { data: restDays, error: restDaysError },
    { data: projects, error: projectsError },
    { data: subscription, error: subscriptionError },
    { data: reminder, error: reminderError },
  ] = await Promise.all([
    supabase.from("profiles").select("id,username,full_name,tagline,bio,location,website,avatar_url,is_verified,timezone,created_at").eq("id", user.id).single(),
    supabase.from("ships").select("id,user_id,body,category,link,shipped_on,created_at").eq("user_id", user.id).order("shipped_on", { ascending: false }).limit(400),
    supabase.from("rest_days").select("rest_on").eq("user_id", user.id).order("rest_on", { ascending: false }).limit(1000),
    supabase.from("projects").select("id,user_id,title,summary,outcome,is_public,is_featured,theme,created_at,updated_at").eq("user_id", user.id).order("updated_at", { ascending: false }).limit(8),
    supabase.from("subscriptions").select("plan,billing_interval,founder_access,status,current_period_end,cancel_at_period_end,stripe_customer_id,stripe_subscription_id").eq("user_id", user.id).maybeSingle(),
    supabase.from("account_reminders").select("goal").eq("user_id", user.id).maybeSingle(),
  ]);
  if (profileError) {
    console.error("Could not load the signed-in Proof profile.", profileError);
    throw new Error("Could not load your Proof profile.");
  }
  if (shipsError) {
    console.error("Could not load the signed-in Proof ships.", shipsError);
    throw new Error("Could not load your shipping log.");
  }
  if (restDaysError) {
    console.error("Could not load the signed-in Proof rest days.", restDaysError);
    throw new Error("Could not load your rest days.");
  }
  if (projectsError) {
    console.error("Could not load the signed-in Proof projects.", projectsError);
  }
  if (subscriptionError) {
    console.error("Could not load the signed-in Proof plan.", subscriptionError);
    throw new Error("Could not load your Proof plan.");
  }
  if (reminderError) {
    console.error("Could not load the signed-in Proof goal.", reminderError);
  }
  const typedSubscription = subscription as SubscriptionRecord | null;
  const isPro = hasProAccess(typedSubscription);
  const timezone = profile.timezone || "UTC";
  const recapWeek = shiftDate(lastCompletedWeekEnd(getDateKey(new Date(), timezone)), -6);
  const { data: answers, error: answersError } = await supabase.from("weekly_recap_answers")
    .select("week_start,answer").eq("user_id", user.id).in("week_start", [recapWeek, shiftDate(recapWeek, -7)]);
  if (answersError) console.error("Could not load recap answers.", answersError);
  return (
    <AppShell>
      <Dashboard
        billingNotice={getBillingNotice(typedSubscription)}
        profile={{ ...(profile as Profile), is_pro: isPro }}
        goal={reminder?.goal ?? ""}
        goalError={reminderError ? "Your goal could not be loaded. Try refreshing the page." : null}
        recapAnswers={(answers ?? []) as { week_start: string; answer: string }[]}
        recapAnswersError={answersError ? "Your recap answers could not be loaded. Try refreshing the page." : null}
        hasBilling={needsBillingPortal(typedSubscription)}
        initialShips={(ships ?? []) as Ship[]}
        initialRestDays={(restDays ?? []).map((restDay) => restDay.rest_on)}
        initialProjects={(projects ?? []) as Project[]}
        projectsError={projectsError ? "Your projects could not be loaded. Try refreshing the page." : null}
        isPro={isPro}
        timeZone={timezone}
        todayKey={getDateKey(new Date(), timezone)}
      />
    </AppShell>
  );
}
