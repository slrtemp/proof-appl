import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { ProjectForm } from "@/components/project-form";
import { ProjectCollaborators } from "@/components/project-collaborators";
import { communityAction } from "@/lib/community-actions";
import { addProjectUpdate, deleteProject, deleteProjectUpdate, editProjectUpdate } from "@/lib/project-actions";
import type { Project, ProjectUpdate } from "@/lib/projects";
import { requireViewer } from "@/lib/viewer";
import { getUserSubscription, hasProAccess } from "@/lib/billing";

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  const { client, user } = await requireViewer();
  const [{ data: project, error: projectError }, { data: profile, error: profileError }, { data: updates, error: updatesError }, subscription] = await Promise.all([
    client.from("projects").select("*").eq("id", id).maybeSingle(),
    client.from("profiles").select("username,is_public").eq("id", user.id).single(),
    client.from("project_updates").select("*").eq("project_id", id).order("created_at", { ascending: false }),
    getUserSubscription(user.id),
  ]);
  if (projectError || profileError || updatesError) { console.error("Could not load project.", projectError || profileError || updatesError); throw new Error("Could not load this project."); }
  if (!project || !profile) notFound();
  const entry = project as Project;
  const owner = entry.user_id === user.id;
  if (!owner) {
    const { data: collaborator, error: accessError } = await client.rpc("community_is_project_collaborator", { target_project: id });
    if (accessError) { console.error("Could not check project access.", accessError); throw new Error("Could not check project access."); }
    if (!collaborator) notFound();
  }
  const items = (updates ?? []) as ProjectUpdate[];
  const isPro = hasProAccess(subscription);
  const state = await searchParams;
  return <AppShell><main className="mx-auto max-w-[920px] px-5 py-10 sm:px-8">
    <Link className="text-xs text-muted hover:text-foreground" href="/projects">← Your projects</Link>
    <header className="mt-6 flex flex-wrap items-end justify-between gap-5"><div><p className="text-[10px] uppercase tracking-[0.15em] text-indigo-200/75">{owner ? `${entry.is_public && profile.is_public ? "Published" : "Private"} project` : "Shared project"}</p><h1 className="mt-2 break-words text-3xl font-semibold tracking-[-0.06em] sm:text-4xl">{entry.title}</h1></div><div className="flex flex-wrap gap-3">{owner && entry.is_public && profile.is_public && <Link className="min-h-11 rounded-control border border-white/10 px-4 py-3 text-xs" href={`/${profile.username}/projects/${entry.id}`}>View public story ↗</Link>}{owner && isPro && <Link className="min-h-11 rounded-control border border-white/10 px-4 py-3 text-xs" href={`/projects/${entry.id}/export`}>Export portfolio ↗</Link>}</div></header>
    {state.error && <p className="mt-5 text-sm text-red-300" role="alert">{state.error}</p>}{state.saved && <p className="mt-5 text-sm text-emerald-200" role="status">{state.saved === "project" ? "Project saved." : state.saved === "update" ? "Update added." : state.saved === "edited" ? "Update saved." : "Update removed."}</p>}
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]"><div className="min-w-0">
      <section><h2 className="text-xl font-medium">Add to the story.</h2><p className="mt-2 text-xs leading-5 text-muted">{!owner ? "The owner controls publication. Updates may be visible publicly if this project is published." : entry.is_public && profile.is_public ? "This project is public. New updates will be public immediately." : entry.is_public ? "Your profile is private. Updates will become public if you make your profile public." : "Updates stay private while this project is private."}</p><form action={addProjectUpdate} className="mt-4 space-y-3"><input type="hidden" name="project_id" value={entry.id}/><label className="sr-only" htmlFor="body">Project update</label><textarea className="min-h-32 w-full rounded-control border border-white/10 bg-surface px-4 py-3 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20" id="body" name="body" maxLength={2000} required placeholder="What changed? What did you learn?"/><label className="sr-only" htmlFor="link">Reference link (optional)</label><input className="w-full rounded-control border border-white/10 bg-surface px-4 py-3 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20" id="link" name="link" maxLength={2048} placeholder="Reference link (optional)"/><button className="min-h-11 rounded-control bg-accent px-4 text-sm font-medium text-white hover:bg-[#7476ff]">Add update</button></form></section>
      <section className="mt-10"><h2 className="text-xl font-medium">The story so far.</h2>{items.length ? <ol className="mt-4">{items.map(item => <li className="border-t border-white/[0.08] py-5" key={item.id}><time className="text-xs text-muted" dateTime={item.created_at}>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(item.created_at))}</time><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">{item.body}</p>{item.link && <a className="mt-3 inline-block break-all text-xs text-indigo-200 underline" href={item.link} target="_blank" rel="noreferrer">View reference ↗</a>}<details className="mt-3"><summary className="min-h-10 cursor-pointer text-xs text-indigo-200">Edit update</summary><form action={editProjectUpdate} className="space-y-3"><input type="hidden" name="project_id" value={id}/><input type="hidden" name="update_id" value={item.id}/><label className="sr-only" htmlFor={`body-${item.id}`}>Update text</label><textarea className="min-h-24 w-full rounded-control border border-white/10 bg-surface px-3 py-3 text-sm" id={`body-${item.id}`} name="body" maxLength={2000} required defaultValue={item.body}/><label className="sr-only" htmlFor={`link-${item.id}`}>Reference link</label><input className="w-full rounded-control border border-white/10 bg-surface px-3 py-3 text-sm" id={`link-${item.id}`} name="link" maxLength={2048} defaultValue={item.link ?? ""} placeholder="Reference link (optional)"/><button className="min-h-10 rounded-control border border-white/10 px-4 text-xs">Save update</button></form></details>{owner && <form action={deleteProjectUpdate}><input type="hidden" name="project_id" value={id}/><input type="hidden" name="update_id" value={item.id}/><ConfirmSubmit message="Delete this update? This cannot be undone.">Delete update</ConfirmSubmit></form>}</li>)}</ol> : <p className="mt-4 text-sm text-muted">No updates yet. Every great story starts somewhere.</p>}</section>
    </div><aside><h2 className="mb-4 text-lg font-medium">Project details</h2><ProjectForm project={entry} isPro={isPro} owner={owner}/>{owner ? <><ProjectCollaborators projectId={id}/><form action={deleteProject} className="mt-4"><input type="hidden" name="id" value={id}/><ConfirmSubmit message="Delete this project and all its updates? This cannot be undone.">Delete project</ConfirmSubmit></form></> : <form action={communityAction} className="mt-4"><input type="hidden" name="action" value="remove-collaborator"/><input type="hidden" name="id" value={id}/><input type="hidden" name="user_id" value={user.id}/><button className="text-xs text-muted hover:text-white">Leave this project</button></form>}</aside></div>
  </main></AppShell>;
}
