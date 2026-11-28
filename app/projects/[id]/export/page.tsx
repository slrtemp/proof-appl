import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PrintPortfolio } from "@/components/print-portfolio";
import type { Project, ProjectUpdate } from "@/lib/projects";
import { requireViewer } from "@/lib/viewer";
import { getUserSubscription, hasProAccess } from "@/lib/billing";

export const dynamic = "force-dynamic";

export default async function ProjectExport({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  const { client, user } = await requireViewer();
  const [{ data: profile, error: profileError }, { data: project, error: projectError }, { data: updates, error: updateError }, subscription] = await Promise.all([
    client.from("profiles").select("full_name").eq("id", user.id).single(),
    client.from("projects").select("*").eq("id", id).eq("user_id", user.id).maybeSingle(),
    client.from("project_updates").select("*").eq("project_id", id).order("created_at", { ascending: true }),
    getUserSubscription(user.id),
  ]);
  if (profileError || projectError || updateError) { console.error("Could not prepare portfolio export.", profileError || projectError || updateError); throw new Error("Could not prepare this export."); }
  if (!profile || !project) notFound();
  if (!hasProAccess(subscription)) redirect("/pricing");
  const entry = project as Project;
  const items = (updates ?? []) as ProjectUpdate[];
  return <main className="portfolio-export mx-auto max-w-[850px] px-5 py-10 sm:px-8">
    <div className="portfolio-export-controls mb-8 flex flex-wrap items-center gap-4"><Link className="text-xs text-muted hover:text-foreground" href={`/projects/${id}`}>← Back to project</Link><PrintPortfolio/><p className="text-xs leading-5 text-muted">Includes every update, including private work. Choose “Save as PDF” in your browser&apos;s print dialog.</p></div>
    <article className="portfolio-document"><p className="portfolio-overline">PROJECT STORY / {profile.full_name}</p><h1>{entry.title}</h1>{entry.summary && <p className="portfolio-summary">{entry.summary}</p>}{entry.outcome && <section><h2>The outcome</h2><p>{entry.outcome}</p></section>}<section><h2>The work behind it</h2>{items.length ? <ol>{items.map(update => <li key={update.id}><time dateTime={update.created_at}>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(update.created_at))}</time><p>{update.body}</p>{update.link && <a href={update.link}>{update.link}</a>}</li>)}</ol> : <p>The story is just beginning.</p>}</section></article>
  </main>;
}
