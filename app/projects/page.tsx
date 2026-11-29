import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { requireViewer } from "@/lib/viewer";
import type { Project } from "@/lib/projects";
import { getUserSubscription, hasProAccess } from "@/lib/billing";

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ error?: string; deleted?: string }> }) {
  const params = await searchParams;
  const { client, user } = await requireViewer();
  const { data, error } = await client.from("projects").select("*").eq("user_id", user.id).order("updated_at", { ascending: false });
  if (error) { console.error("Could not load projects.", error); throw new Error("Could not load your projects. Check the project database setup."); }
  const projects = (data ?? []) as Project[];
  const isPro = hasProAccess(await getUserSubscription(user.id));
  return <AppShell><main className="mx-auto max-w-[1000px] px-5 py-10 sm:px-8 sm:py-14">
    <header className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs uppercase tracking-[0.15em] text-indigo-200/75">Your work, in context</p><h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em] sm:text-5xl">Projects in the making.</h1><p className="mt-3 max-w-lg text-sm leading-6 text-muted">Collect the steps behind your work. Share the story when you&apos;re ready.</p></div><Link className="inline-flex min-h-11 items-center gap-2 rounded-control bg-accent px-4 text-sm font-medium text-white hover:bg-[#7476ff]" href="/projects/new"><Plus size={16}/> New project</Link></header>
    {params.error && <p className="mt-6 text-sm text-red-300" role="alert">{params.error === "setup" ? "Projects require Supabase configuration." : params.error}</p>}
    {params.deleted && <p className="mt-6 text-sm text-emerald-200" role="status">Project and its updates deleted.</p>}
    {isPro && <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-y border-indigo-200/10 py-4"><div><p className="text-sm font-medium">A portfolio, your way.</p><p className="mt-1 text-xs text-muted">Choose and arrange the projects you want to share.</p></div><Link className="inline-flex min-h-10 items-center gap-2 text-xs text-indigo-200 hover:text-white" href="/projects/portfolio">Curate a portfolio <ArrowRight size={14} /></Link></div>}
    {projects.length ? <div className="mt-10 border-t border-white/[0.08]">{projects.map(project => <Link className="group flex items-center justify-between gap-4 border-b border-white/[0.08] py-6" href={`/projects/${project.id}`} key={project.id}><div className="min-w-0"><span className="text-[10px] uppercase tracking-[0.12em] text-indigo-200/75">{project.is_public ? "Published" : "Private"}{project.is_featured ? " · Featured" : ""}</span><h2 className="mt-2 break-words text-xl font-medium">{project.title}</h2>{project.summary && <p className="mt-2 line-clamp-2 text-sm text-muted">{project.summary}</p>}</div><ArrowRight className="shrink-0 text-muted group-hover:text-foreground" size={18}/></Link>)}</div> : <div className="mt-10 border-y border-white/[0.08] py-12"><h2 className="text-xl font-medium">Start with something you&apos;re building.</h2><p className="mt-2 text-sm leading-6 text-muted">Your project stays private until you choose to publish it.</p><Link className="mt-5 inline-flex items-center gap-2 text-sm text-indigo-200" href="/projects/new">Create your first project <ArrowRight size={15}/></Link></div>}
  </main></AppShell>;
}
