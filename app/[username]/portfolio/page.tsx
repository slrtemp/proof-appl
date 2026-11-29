import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { parsePortfolioIds } from "@/lib/curated-portfolio";
import { getPublicProfile } from "@/lib/profiles";
import type { Project } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";

export default async function PublicPortfolioPage({ params, searchParams }: { params: Promise<{ username: string }>; searchParams: Promise<{ projects?: string | string[] }> }) {
  const { username } = await params;
  const query = await searchParams;
  const ids = parsePortfolioIds(typeof query.projects === "string" ? query.projects : undefined);
  if (!ids) notFound();
  const data = await getPublicProfile(username);
  if (!data?.profile.is_pro) notFound();
  const client = await createClient();
  if (!client) throw new Error("Could not load this portfolio.");
  const { data: projects, error } = await client.from("projects").select("*").eq("user_id", data.profile.id).eq("is_public", true).in("id", ids);
  if (error) {
    console.error("Could not load public portfolio.", error);
    throw new Error("Could not load this portfolio.");
  }
  const byId = new Map(((projects ?? []) as Project[]).map((project) => [project.id.toLowerCase(), project]));
  const ordered = ids.map((id) => byId.get(id.toLowerCase())).filter((project): project is Project => Boolean(project));
  return <AppShell><main className="mx-auto max-w-[900px] px-5 py-12 sm:px-8 sm:py-20">
    <Link className="text-xs text-muted hover:text-foreground" href={`/${data.profile.username}`}>← {data.profile.full_name}&apos;s profile</Link>
    <header className="mt-10 border-b border-white/[0.08] pb-10"><p className="text-[10px] uppercase tracking-[0.16em] text-indigo-200/70">Selected work / {data.profile.full_name}</p><h1 className="mt-4 text-4xl font-semibold tracking-[-0.06em] sm:text-6xl">The work, in context.</h1><p className="mt-4 max-w-lg text-sm leading-6 text-muted">{data.profile.tagline || "A selection of projects and the steps behind them."}</p></header>
    {ordered.length ? <ol>{ordered.map((project, index) => <li className="border-b border-white/[0.08]" key={project.id}><Link className="group grid gap-3 py-8 sm:grid-cols-[70px_1fr_auto]" href={`/${data.profile.username}/projects/${project.id}`}><span className="text-xs text-indigo-200/70">{String(index + 1).padStart(2, "0")}</span><div><h2 className="break-words text-2xl font-medium tracking-[-0.04em]">{project.title}</h2>{project.summary && <p className="mt-3 max-w-xl whitespace-pre-wrap break-words text-sm leading-6 text-muted">{project.summary}</p>}</div><ArrowUpRight className="text-muted group-hover:text-foreground" size={18} /></Link></li>)}</ol> : <p className="py-10 text-sm text-muted">No projects in this selection are currently public.</p>}
    {ordered.length < ids.length && ordered.length > 0 && <p className="mt-5 text-xs text-muted">Some projects in this selection are no longer public.</p>}
  </main></AppShell>;
}
