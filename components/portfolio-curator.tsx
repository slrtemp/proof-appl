"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Copy, X } from "lucide-react";

import { MAX_PORTFOLIO_PROJECTS, portfolioPath } from "@/lib/curated-portfolio";
import type { Project } from "@/lib/projects";

export function PortfolioCurator({ projects, username, isPublic }: { projects: Project[]; username: string; isPublic: boolean }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const publicProjects = projects.filter((project) => project.is_public);
  const selectedProjects = selected.map((id) => publicProjects.find((project) => project.id === id)).filter((project): project is Project => Boolean(project));
  const path = portfolioPath(username, selected);

  function move(index: number, direction: -1 | 1) {
    const next = [...selected];
    const other = index + direction;
    if (other < 0 || other >= next.length) return;
    [next[index], next[other]] = [next[other], next[index]];
    setSelected(next);
    setStatus("");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
      setStatus("Link copied.");
    } catch {
      setStatus("Could not copy automatically. Open the portfolio and copy its address from your browser.");
    }
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1fr]">
      <section aria-labelledby="available-projects">
        <h2 className="text-lg font-medium" id="available-projects">Choose your work</h2>
        <p className="mt-2 text-xs leading-5 text-muted">Only published projects can be shared. Choose up to {MAX_PORTFOLIO_PROJECTS}.</p>
        {!isPublic && <p className="mt-4 rounded-control border border-amber-200/20 bg-amber-200/[0.05] p-3 text-xs leading-5 text-amber-100">Your profile is private. <Link className="underline" href="/settings#profile">Make it public</Link> before sharing a portfolio.</p>}
        {publicProjects.length ? <ul className="mt-5 border-t border-white/[0.08]">{publicProjects.map((project) => {
          const checked = selected.includes(project.id);
          return <li className="border-b border-white/[0.08]" key={project.id}><label className="flex min-h-16 cursor-pointer items-center gap-3 py-3"><input checked={checked} disabled={!checked && selected.length >= MAX_PORTFOLIO_PROJECTS} onChange={() => { setSelected((current) => checked ? current.filter((id) => id !== project.id) : [...current, project.id]); setStatus(""); }} type="checkbox" /><span className="min-w-0"><span className="block break-words text-sm font-medium">{project.title}</span>{project.summary && <span className="mt-1 block line-clamp-1 text-xs text-muted">{project.summary}</span>}</span></label></li>;
        })}</ul> : <p className="mt-5 text-sm text-muted">No published projects yet. <Link className="text-indigo-200 underline" href="/projects">Open your projects</Link> to publish one.</p>}
      </section>
      <section className="rounded-card border border-indigo-200/15 bg-[#15151d] p-5 sm:p-6" aria-labelledby="portfolio-order">
        <p className="text-[10px] uppercase tracking-[0.15em] text-indigo-200/70">Your selection</p>
        <h2 className="mt-2 text-xl font-medium" id="portfolio-order">Put the story in order.</h2>
        <p className="mt-2 text-xs leading-5 text-muted">Your choices live in the link. Create a new link whenever you want a different selection.</p>
        {selectedProjects.length ? <ol className="mt-5 space-y-2">{selectedProjects.map((project, index) => <li className="flex items-center gap-2 rounded-control border border-white/[0.08] bg-black/10 p-3" key={project.id}><span className="w-6 text-xs text-indigo-200/70">{String(index + 1).padStart(2, "0")}</span><span className="min-w-0 flex-1 break-words text-sm">{project.title}</span><button aria-label={`Move ${project.title} up`} className="rounded p-2 text-muted hover:text-foreground disabled:opacity-30" disabled={index === 0} onClick={() => move(index, -1)} type="button"><ArrowUp size={14} /></button><button aria-label={`Move ${project.title} down`} className="rounded p-2 text-muted hover:text-foreground disabled:opacity-30" disabled={index === selectedProjects.length - 1} onClick={() => move(index, 1)} type="button"><ArrowDown size={14} /></button><button aria-label={`Remove ${project.title}`} className="rounded p-2 text-muted hover:text-foreground" onClick={() => { setSelected((current) => current.filter((id) => id !== project.id)); setStatus(""); }} type="button"><X size={14} /></button></li>)}</ol> : <p className="mt-6 border-y border-white/[0.08] py-6 text-sm text-muted">Choose a project to begin.</p>}
        {selected.length > 0 && isPublic && <div className="mt-5 flex flex-wrap gap-3"><Link className="inline-flex min-h-11 items-center rounded-control bg-accent px-4 text-sm font-medium text-white hover:bg-[#7476ff]" href={path}>View portfolio</Link><button className="inline-flex min-h-11 items-center gap-2 rounded-control border border-white/10 px-4 text-sm text-muted hover:text-foreground" onClick={copyLink} type="button"><Copy size={14} /> Copy link</button></div>}
        {status && <p className="mt-3 flex items-center gap-1 text-xs text-muted" role="status">{status === "Link copied." && <Check size={13} />}{status}</p>}
        <p className="mt-5 text-[11px] leading-5 text-muted">A shared link only shows projects that are still public while your profile and Pro access are active.</p>
      </section>
    </div>
  );
}
