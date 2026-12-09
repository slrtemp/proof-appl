import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const client = await createClient();
  if (!client) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const { data: { user }, error: userError } = await client.auth.getUser();
  if (userError || !user) return NextResponse.json({ error: "Sign in to search your workspace." }, { status: 401 });

  const [owned, memberships, ships] = await Promise.all([
    client.from("projects").select("id,title").eq("user_id", user.id).order("updated_at", { ascending: false }),
    client.from("project_collaborators").select("project_id").eq("user_id", user.id).eq("status", "accepted"),
    client.from("ships").select("id,body,category,shipped_on").eq("user_id", user.id).order("shipped_on", { ascending: false }).limit(8),
  ]);
  if (owned.error || memberships.error || ships.error) {
    console.error("Could not load command menu results.", owned.error || memberships.error || ships.error);
    return NextResponse.json({ error: "Could not load your projects and recent ships." }, { status: 500 });
  }
  const sharedIds = (memberships.data ?? []).map((item) => item.project_id);
  const shared = sharedIds.length
    ? await client.from("projects").select("id,title").in("id", sharedIds).order("updated_at", { ascending: false })
    : { data: [], error: null };
  if (shared.error) {
    console.error("Could not load shared projects for command menu.", shared.error);
    return NextResponse.json({ error: "Could not load your shared projects." }, { status: 500 });
  }
  const projects = [...(owned.data ?? []), ...(shared.data ?? [])].filter((project, index, list) => list.findIndex((other) => other.id === project.id) === index);
  return NextResponse.json({ projects, ships: ships.data ?? [] }, { headers: { "Cache-Control": "private, no-store" } });
}
