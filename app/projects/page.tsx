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
  const { data: memberships, error: membershipsError } = await client.from("project_collaborators").select("project_id").eq("user_id", user.id).eq("status", "accepted");
  if (membershipsError) { console.error("Could not load shared projects.", membershipsError); throw new Error("Could not load shared projects."); }
  const sharedIds = (memberships ?? []).map(item => item.project_id);
  const sharedResult = sharedIds.length ? await client.from("projects").select("*").in("id", sharedIds).order("updated_at", { ascending: false }) : { data: [], error: null };
  if (sharedResult.error) { console.error("Could not load shared projects.", sharedResult.error); throw new Error("Could not load shared projects."); }
  const shared = (sharedResult.data ?? []) as Project[];
  const isPro = hasProAccess(await getUserSubscription(user.id));
  return <AppShell><main className="proof-page-enter mx-auto max-w-[1160px] px-5 py-9 sm:px-8 sm:py-14">
    <header className="proof-panel flex flex-wrap items-end justify-between gap-5 rounded-[24px] border border-indigo-200/[0.12] p-6 sm:p-9">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-indigo-200/75">Your work, in context</p>
        <h1 className="mt-4 font-serif text-[38px] leading-[1.08] sm:text-[52px]">The bigger <em className="text-indigo-200">picture.</em></h1>
        <p className="mt-3 max-w-lg text-sm leading-6 text-muted sm:text-base">A home for the projects you&apos;re building, and the steps that got you there.</p>
      </div>
      <Link className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-white hover:bg-[#7476ff]" href="/projects/new"><Plus size={17}/> New project</Link>
    </header>
    {params.error && <p className="mt-6 text-sm text-red-300" role="alert">{params.error === "setup" ? "Projects require Supabase configuration." : params.error}</p>}
    {params.deleted && <p className="mt-6 text-sm text-emerald-200" role="status">Project and its updates deleted.</p>}
    {isPro && <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-indigo-200/10 bg-indigo-300/[0.04] px-5 py-4"><div><p className="text-sm font-medium">A portfolio, your way.</p><p className="mt-1 text-xs leading-5 text-muted">Choose and arrange the projects you want to share.</p></div><Link className="inline-flex min-h-11 items-center gap-2 text-sm text-indigo-200 hover:text-white" href="/projects/portfolio">Curate a portfolio <ArrowRight size={14} /></Link></div>}
    <section className="mt-10" aria-labelledby="projects-list-title">
      <div className="mb-5 flex items-center justify-between gap-4"><h2 className="text-lg font-medium" id="projects-list-title">Your projects</h2><span className="text-xs text-muted">{projects.length} {projects.length === 1 ? "project" : "projects"}</span></div>
      {projects.length ? <div className="grid gap-3 sm:grid-cols-2">{projects.map(project => (
        <Link className="group flex min-h-[190px] min-w-0 flex-col rounded-[20px] border border-white/[0.08] bg-surface p-5 transition-colors hover:border-indigo-200/25 hover:bg-[#191921] sm:p-6" href={`/projects/${project.id}`} key={project.id}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`rounded-full border px-3 py-1 text-[11px] font-medium ${project.is_public ? "border-emerald-200/15 bg-emerald-200/[0.05] text-emerald-200" : "border-white/[0.08] text-muted"}`}>{project.is_public ? "Published" : "Private"}</span>
            {project.is_featured && <span className="text-[11px] text-indigo-200">Featured</span>}
          </div>
          <h3 className="mt-5 break-words text-xl font-medium">{project.title}</h3>
          {project.summary && <p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-muted">{project.summary}</p>}
          <span className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs text-muted">Open project <ArrowRight className="transition-transform group-hover:translate-x-1 group-hover:text-foreground" size={16}/></span>
        </Link>
      ))}</div> : <div className="rounded-[20px] border border-dashed border-white/[0.1] bg-white/[0.015] px-6 py-12 sm:px-8"><h3 className="font-serif text-2xl">Start with something you&apos;re building.</h3><p className="mt-3 text-sm leading-6 text-muted">Your project stays private until you choose to publish it.</p><Link className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-indigo-200 hover:text-white" href="/projects/new">Create your first project <ArrowRight size={15}/></Link></div>}
    </section>
    <section className="mt-12" aria-labelledby="shared-projects-title"><div className="mb-5 flex items-center justify-between gap-4"><h2 className="text-lg font-medium" id="shared-projects-title">Shared with you</h2><Link className="text-xs text-indigo-200 hover:text-white" href="/community">Community invitations ↗</Link></div>{shared.length ? <div className="grid gap-3 sm:grid-cols-2">{shared.map(project => <Link className="rounded-[20px] border border-indigo-200/10 bg-surface p-6 hover:border-indigo-200/30" href={`/projects/${project.id}`} key={project.id}><p className="text-xs text-indigo-200">Shared project</p><h3 className="mt-3 break-words text-xl font-medium">{project.title}</h3><p className="mt-2 break-words text-sm text-muted">{project.summary}</p></Link>)}</div> : <p className="text-sm text-muted">Projects you collaborate on will appear here.</p>}</section>
  </main></AppShell>;
}
