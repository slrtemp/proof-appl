import type { Project, ProjectUpdate } from "@/lib/projects";
import { presentationTheme } from "@/lib/projects";

const themes = {
  classic: "border-white/[0.08] bg-surface",
  editorial: "border-indigo-200/20 bg-[#171525]",
  contrast: "border-emerald-200/20 bg-[#101c1a]",
};

export function ProjectStory({ project, updates, isPro }: { project: Project; updates: ProjectUpdate[]; isPro: boolean }) {
  const theme = presentationTheme(project, isPro);
  return <article className={`project-story project-story-${theme} rounded-card border p-6 sm:p-10 ${themes[theme]}`}>
    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-200/75">A project in progress</p>
    <h1 className="mt-4 break-words text-4xl font-semibold tracking-[-0.06em] sm:text-5xl">{project.title}</h1>
    {project.summary && <p className="mt-5 max-w-2xl whitespace-pre-wrap break-words text-sm leading-7 text-muted">{project.summary}</p>}
    {project.outcome && <section className="mt-8 border-t border-white/[0.08] pt-6"><h2 className="text-xs font-medium uppercase tracking-[0.12em] text-indigo-200/75">The outcome</h2><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7">{project.outcome}</p></section>}
    <section className="mt-8 border-t border-white/[0.08] pt-6"><h2 className="text-lg font-medium">The work behind it.</h2><p className="mt-1 text-xs text-muted">The steps, decisions, and lessons along the way.</p>
      {updates.length ? <ol className="mt-5 space-y-5">{updates.map(update => <li className="border-l border-indigo-300/25 pl-4" key={update.id}><time className="text-[10px] text-muted" dateTime={update.created_at}>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(update.created_at))}</time><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">{update.body}</p>{update.link && <a className="mt-2 inline-block break-all text-xs text-indigo-200 underline underline-offset-4" href={update.link} target="_blank" rel="noreferrer">View reference ↗</a>}</li>)}</ol> : <p className="mt-4 text-sm text-muted">The story is just beginning.</p>}
    </section>
  </article>;
}
