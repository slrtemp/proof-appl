import { NextResponse } from "next/server";

import { parseDraftShip } from "@/lib/draft-ship";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const client = await createClient();
  if (!client) return NextResponse.json({ error: "Sign-in is not configured." }, { status: 503 });
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Sign in to save your test ship." }, { status: 401 });
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid test ship." }, { status: 400 });
  }
  if (!input || typeof input !== "object" || !("id" in input) || typeof input.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.id)) {
    return NextResponse.json({ error: "The test ship identifier is invalid." }, { status: 400 });
  }
  let draft;
  try {
    draft = parseDraftShip(input);
  } catch {
    return NextResponse.json({ error: "The test ship is invalid." }, { status: 400 });
  }
  const { data: ship, error } = await client.rpc("import_demo_ship", {
    draft_id: input.id, ship_body: draft.body, ship_category: draft.category,
  });
  if (error) {
    if (error.message.includes("already logged") || error.message.includes("rest day")) {
      return NextResponse.json({ error: "Today already has a ship or rest day. Your test ship is still saved here for later." }, { status: 409 });
    }
    console.error("Could not import the test ship.", error);
    return NextResponse.json({ error: "Your test ship could not be saved. Refresh to retry." }, { status: 500 });
  }
  return NextResponse.json({ ship });
}
