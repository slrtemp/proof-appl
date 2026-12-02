import Link from "next/link";
import { saveProject } from "@/lib/project-actions";
import type { Project } from "@/lib/projects";

const field = "mt-2 w-full rounded-control border border-white/[0.1] bg-background px-3 py-3 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

export function ProjectForm({ project, isPro, owner = true }: { project?: Project; isPro: boolean; owner?: boolean }) {
  return <form action={saveProject} className="space-y-5 rounded-card border border-white/[0.08] bg-surface p-5 sm:p-7">
    {project && <input type="hidden" name="id" value={project.id}/>}
    <div><label className="text-xs text-muted" htmlFor="title">Project name</label><input className={field} id="title" name="title" maxLength={100} required defaultValue={project?.title} placeholder="What are you building?"/></div>
    <div><label className="text-xs text-muted" htmlFor="summary">The idea <span className="text-muted/70">· optional</span></label><textarea className={`${field} min-h-24`} id="summary" name="summary" maxLength={500} defaultValue={project?.summary} placeholder="What is it, and why does it matter?"/></div>
    <div><label className="text-xs text-muted" htmlFor="outcome">The outcome <span className="text-muted/70">· optional</span></label><textarea className={`${field} min-h-24`} id="outcome" name="outcome" maxLength={1000} defaultValue={project?.outcome} placeholder="What happened, or what did you learn?"/></div>
    {owner && <div className="space-y-4 border-t border-white/[0.08] pt-5">
      <label className="flex items-start gap-3 text-sm"><input className="mt-1 rounded border-white/20 bg-background text-accent focus:ring-accent" type="checkbox" name="is_public" defaultChecked={project?.is_public}/><span>Publish this project<span className="mt-1 block text-xs leading-5 text-muted">The project and every update are visible when your profile is public. Leave unchecked to keep them private.</span></span></label>
      {isPro ? <><label className="flex items-start gap-3 text-sm"><input className="mt-1 rounded border-white/20 bg-background text-accent focus:ring-accent" type="checkbox" name="is_featured" defaultChecked={project?.is_featured}/><span>Feature on your profile<span className="mt-1 block text-xs leading-5 text-muted">Give this project a prominent place when it is published.</span></span></label>
        <div><label className="text-xs text-muted" htmlFor="theme">Project presentation · Pro</label><select className={field} id="theme" name="theme" defaultValue={project?.theme ?? "classic"}><option value="classic">Classic</option><option value="editorial">Editorial</option><option value="contrast">Contrast</option></select></div>
      </> : <p className="text-xs leading-5 text-muted"><Link className="text-indigo-200 underline underline-offset-4" href="/pricing">Explore Pro</Link> for featured projects, portfolio styles, and printable portfolio export.</p>}
    </div>}
    {!owner && <p className="text-xs leading-5 text-muted">Only the project owner can change publishing and presentation settings.</p>}
    <button className="inline-flex min-h-11 items-center rounded-control bg-accent px-5 text-sm font-medium text-white hover:bg-[#7476ff]">Save project</button>
  </form>;
}
