import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ProjectStory } from "@/components/project-story";
import { getPublicProfile } from "@/lib/profiles";
import type { Project, ProjectUpdate } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";

export default async function PublicProject({ params }: { params: Promise<{ username: string; id: string }> }) {
  const { username, id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  const [data, client] = await Promise.all([getPublicProfile(username), createClient()]);
  if (!data || !client) notFound();
  const { data: project, error } = await client.from("projects").select("*").eq("id", id).eq("user_id", data.profile.id).eq("is_public", true).maybeSingle();
  if (error) { console.error("Could not load public project.", error); throw new Error("Could not load this project."); }
  if (!project) notFound();
  const { data: updates, error: updatesError } = await client.from("project_updates").select("*").eq("project_id", id).order("created_at", { ascending: true });
  if (updatesError) { console.error("Could not load public project updates.", updatesError); throw new Error("Could not load project updates."); }
  return <AppShell><main className="mx-auto max-w-[900px] px-5 py-10 sm:px-8"><Link className="mb-6 inline-block text-xs text-muted hover:text-foreground" href={`/${username}`}>← {data.profile.full_name}&apos;s profile</Link><ProjectStory project={project as Project} updates={(updates ?? []) as ProjectUpdate[]} isPro={data.profile.is_pro}/></main></AppShell>;
}
