import { NextResponse } from "next/server";

import { getDateKey } from "@/lib/dates";
import { lastCompletedWeekEnd } from "@/lib/recap";
import { shiftDate } from "@/lib/streaks";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const client = await createClient();
  const admin = createAdminClient();
  if (!client || !admin) return NextResponse.json({ error: "Recap answers are not configured." }, { status: 503 });
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Sign in to save your answer." }, { status: 401 });
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid answer." }, { status: 400 });
  }
  if (!input || typeof input !== "object" || !("answer" in input) || typeof input.answer !== "string" || !("weekStart" in input) || typeof input.weekStart !== "string") {
    return NextResponse.json({ error: "Send a valid answer." }, { status: 400 });
  }
  const answer = input.answer.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
  if (answer.length > 280) return NextResponse.json({ error: "Keep your answer under 280 characters." }, { status: 400 });
  const { data: profile, error: profileError } = await client.from("profiles").select("timezone").eq("id", user.id).single();
  if (profileError || !profile) {
    console.error("Could not load the recap timezone.", profileError);
    return NextResponse.json({ error: "Your recap could not be loaded." }, { status: 500 });
  }
  const currentWeek = shiftDate(lastCompletedWeekEnd(getDateKey(new Date(), profile.timezone || "UTC")), -6);
  if (input.weekStart !== currentWeek) return NextResponse.json({ error: "This recap has changed. Refresh and try again." }, { status: 409 });
  const { error } = await admin.from("weekly_recap_answers").upsert({
    user_id: user.id, week_start: currentWeek, answer, updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,week_start" });
  if (error) {
    console.error("Could not save the recap answer.", error);
    return NextResponse.json({ error: "Your answer could not be saved." }, { status: 500 });
  }
  return NextResponse.json({ answer });
}
