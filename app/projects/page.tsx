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
  return <AppShell><main className="proof-page-enter proof-projects-page mx-auto max-w-[1160px] px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-16">
    <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.1] pb-8 sm:pb-10">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-200/75">Workspace <span className="px-2 text-indigo-200/35">/</span> Projects</p>
        <h1 className="mt-5 font-serif text-[42px] leading-[1.04] sm:text-[60px]">The bigger <em className="text-indigo-200">picture.</em></h1>
        <p className="mt-4 max-w-lg text-sm leading-6 text-[#a6a6b5] sm:text-base">A home for the projects you&apos;re building, and the steps that got you there.</p>
      </div>
      <Link className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-white hover:bg-[#7476ff]" href="/projects/new"><Plus size={17}/> New project</Link>
    </header>
    {params.error && <p className="mt-6 text-sm text-red-300" role="alert">{params.error === "setup" ? "Projects require Supabase configuration." : params.error}</p>}
    {params.deleted && <p className="mt-6 text-sm text-emerald-200" role="status">Project and its updates deleted.</p>}
    {isPro && <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-indigo-200/10 bg-indigo-300/[0.04] px-5 py-4"><div><p className="text-sm font-medium">A portfolio, your way.</p><p className="mt-1 text-xs leading-5 text-muted">Choose and arrange the projects you want to share.</p></div><Link className="inline-flex min-h-11 items-center gap-2 text-sm text-indigo-200 hover:text-white" href="/projects/portfolio">Curate a portfolio <ArrowRight size={14} /></Link></div>}
    <section className="mt-10" aria-labelledby="projects-list-title">
      <div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-200/70">Your work</p><h2 className="mt-2 font-serif text-3xl" id="projects-list-title">Your projects.</h2></div><span className="text-xs text-muted">{projects.length} {projects.length === 1 ? "project" : "projects"}</span></div>
      {projects.length ? <div className="grid gap-3 sm:grid-cols-2">{projects.map(project => (
        <Link className="proof-workspace-card group flex min-h-[200px] min-w-0 flex-col rounded-[20px] p-5 sm:p-6" href={`/projects/${project.id}`} key={project.id}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`rounded-full border px-3 py-1 text-[11px] font-medium ${project.is_public ? "border-emerald-200/15 bg-emerald-200/[0.05] text-emerald-200" : "border-white/[0.08] text-muted"}`}>{project.is_public ? "Published" : "Private"}</span>
            {project.is_featured && <span className="text-[11px] text-indigo-200">Featured</span>}
          </div>
          <h3 className="mt-5 break-words font-serif text-[25px] leading-tight">{project.title}</h3>
          {project.summary && <p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-muted">{project.summary}</p>}
          <span className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4 text-xs text-muted">Open project <ArrowRight className="transition-transform group-hover:text-foreground motion-safe:group-hover:translate-x-1" size={16}/></span>
        </Link>
      ))}</div> : <div className="rounded-[20px] border border-dashed border-white/[0.1] bg-white/[0.015] px-6 py-12 sm:px-8"><h3 className="font-serif text-2xl">Start with something you&apos;re building.</h3><p className="mt-3 text-sm leading-6 text-muted">Your project stays private until you choose to publish it.</p><Link className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-indigo-200 hover:text-white" href="/projects/new">Create your first project <ArrowRight size={15}/></Link></div>}
    </section>
    <section className="mt-12" aria-labelledby="shared-projects-title"><div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-200/70">Made together</p><h2 className="mt-2 font-serif text-3xl" id="shared-projects-title">Shared with you.</h2></div><Link className="inline-flex min-h-11 items-center text-xs text-indigo-200 hover:text-white" href="/community">Community invitations ↗</Link></div>{shared.length ? <div className="grid gap-3 sm:grid-cols-2">{shared.map(project => <Link className="proof-workspace-card block min-w-0 rounded-[20px] p-6" href={`/projects/${project.id}`} key={project.id}><p className="text-[10px] uppercase tracking-[0.15em] text-indigo-200">Shared project</p><h3 className="mt-3 break-words font-serif text-2xl">{project.title}</h3><p className="mt-2 break-words text-sm text-muted">{project.summary}</p></Link>)}</div> : <div className="rounded-[20px] border border-dashed border-white/[0.1] px-5 py-6"><p className="text-sm text-muted">Projects you collaborate on will appear here.</p></div>}</section>
  </main></AppShell>;
}
