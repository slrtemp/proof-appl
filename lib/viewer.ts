import { cache } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const getViewer = cache(async () => {
  await connection();
  const client = await createClient();
  if (!client) return { client: null, user: null };
  const { data: { user }, error } = await client.auth.getUser();
  if (error && error.name !== "AuthSessionMissingError") {
    console.error("Could not verify the Proof session.", error);
    throw new Error("Could not verify your session. Please try again.");
  }
  return { client, user };
});

export async function requireViewer(nextPath?: string) {
  const { client, user } = await getViewer();
  if (!client) redirect("/login?error=auth-not-configured");
  if (!user) redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  return { client, user };
}
