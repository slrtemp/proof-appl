import Link from "next/link";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { PortfolioCurator } from "@/components/portfolio-curator";
import { getUserSubscription, hasProAccess } from "@/lib/billing";
import type { Project } from "@/lib/projects";
import { requireViewer } from "@/lib/viewer";

export default async function CuratePortfolioPage() {
  const { client, user } = await requireViewer();
  if (!hasProAccess(await getUserSubscription(user.id))) redirect("/pricing");
  const { data: profile, error: profileError } = await client.from("profiles").select("username,is_public").eq("id", user.id).single();
  if (profileError || !profile) {
    console.error("Could not load portfolio editor.", profileError);
    throw new Error("Could not load your portfolio.");
  }
  const projects: Project[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await client.from("projects").select("*").eq("user_id", user.id).eq("is_public", true).order("updated_at", { ascending: false }).order("id").range(offset, offset + 999);
    if (error) {
      console.error("Could not load portfolio projects.", error);
      throw new Error("Could not load your portfolio.");
    }
    projects.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return <AppShell><main className="mx-auto max-w-[1000px] px-5 py-10 sm:px-8 sm:py-14">
    <Link className="text-xs text-muted hover:text-foreground" href="/projects">← Your projects</Link>
    <header className="mt-7"><p className="text-[10px] uppercase tracking-[0.16em] text-indigo-200/70">Proof Pro / Portfolio</p><h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em]">A selection worth sharing.</h1><p className="mt-3 max-w-lg text-sm leading-6 text-muted">Bring a few stories together, in the order that feels right to you.</p></header>
    <PortfolioCurator isPublic={profile.is_public} projects={projects} username={profile.username} />
  </main></AppShell>;
}
