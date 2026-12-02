"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { projectLink, type ProjectTheme } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";
import { getUserSubscription, hasProAccess } from "@/lib/billing";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const themes: ProjectTheme[] = ["classic", "editorial", "contrast"];

async function workspace() {
  const client = await createClient();
  if (!client) redirect("/projects?error=setup");
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) redirect("/login");
  return { client, user };
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function saveProject(form: FormData) {
  const id = String(form.get("id") || "");
  const path = id && uuid.test(id) ? `/projects/${id}` : "/projects/new";
  if (id && !uuid.test(id)) fail("/projects", "Invalid project.");
  const title = String(form.get("title") || "").trim();
  const summary = String(form.get("summary") || "").trim();
  const outcome = String(form.get("outcome") || "").trim();
  if (!title || title.length > 100 || summary.length > 500 || outcome.length > 1000) fail(path, "Check the title and field lengths, then try again.");
  const { client, user } = await workspace();
  let owner = true;
  if (id) {
    const { data: project, error: lookupError } = await client.from("projects").select("user_id").eq("id", id).maybeSingle();
    if (lookupError || !project) fail(path, "Project not found or unavailable.");
    owner = project.user_id === user.id;
    if (!owner) {
      const { data: collaborator, error: accessError } = await client.rpc("community_is_project_collaborator", { target_project: id });
      if (accessError || !collaborator) fail(path, "Project not found or unavailable.");
    }
  }
  const isPro = hasProAccess(await getUserSubscription(user.id));
  const requestedTheme = String(form.get("theme") || "classic");
  if (!themes.includes(requestedTheme as ProjectTheme)) fail(path, "Choose a valid portfolio style.");
  const fields = {
    title, summary, outcome,
    ...(owner ? { is_public: form.get("is_public") === "on" } : {}),
    ...(owner && isPro ? { is_featured: form.get("is_featured") === "on", theme: requestedTheme } : {}),
  };
  const query = id
    ? client.from("projects").update(fields).eq("id", id)
    : client.from("projects").insert({ ...fields, user_id: user.id });
  const { data, error } = await query.select("id").single();
  if (error || !data) {
    console.error("Could not save project.", error);
    fail(path, "Could not save your project. Please try again.");
  }
  revalidatePath("/projects");
  revalidatePath("/");
  redirect(`/projects/${data.id}?saved=project`);
}

export async function addProjectUpdate(form: FormData) {
  const id = String(form.get("project_id") || "");
  if (!uuid.test(id)) fail("/projects", "Invalid project.");
  const path = `/projects/${id}`;
  const body = String(form.get("body") || "").trim();
  if (!body || body.length > 2000) fail(path, "Write an update of up to 2000 characters.");
  let link: string | null;
  try {
    link = projectLink(String(form.get("link") || ""));
  } catch (error) {
    fail(path, error instanceof Error ? error.message : "Enter a valid website link.");
  }
  const { client, user } = await workspace();
  const { data: project, error: lookupError } = await client.from("projects").select("id,user_id").eq("id", id).maybeSingle();
  if (lookupError || !project) {
    if (lookupError) console.error("Could not find project.", lookupError);
    fail(path, "Project not found or unavailable.");
  }
  if (project.user_id !== user.id) {
    const { data: collaborator, error: accessError } = await client.rpc("community_is_project_collaborator", { target_project: id });
    if (accessError || !collaborator) fail(path, "Project not found or unavailable.");
  }
  const { error } = await client.from("project_updates").insert({ project_id: id, body, link });
  if (error) {
    console.error("Could not save project update.", error);
    fail(path, "Could not save your update. Please try again.");
  }
  revalidatePath(path);
  redirect(`${path}?saved=update`);
}

export async function editProjectUpdate(form: FormData) {
  const id = String(form.get("project_id") || "");
  const updateId = String(form.get("update_id") || "");
  if (!uuid.test(id) || !uuid.test(updateId)) fail("/projects", "Invalid update.");
  const path = `/projects/${id}`;
  const body = String(form.get("body") || "").trim();
  if (!body || body.length > 2000) fail(path, "Write an update of up to 2000 characters.");
  let link: string | null;
  try {
    link = projectLink(String(form.get("link") || ""));
  } catch (error) {
    fail(path, error instanceof Error ? error.message : "Enter a valid website link.");
  }
  const { client } = await workspace();
  const { data, error } = await client.from("project_updates").update({ body, link }).eq("id", updateId).eq("project_id", id).select("id").maybeSingle();
  if (error || !data) {
    if (error) console.error("Could not edit project update.", error);
    fail(path, "Could not edit this update.");
  }
  revalidatePath(path);
  redirect(`${path}?saved=edited`);
}

export async function deleteProjectUpdate(form: FormData) {
  const id = String(form.get("project_id") || "");
  const updateId = String(form.get("update_id") || "");
  if (!uuid.test(id) || !uuid.test(updateId)) fail("/projects", "Invalid update.");
  const path = `/projects/${id}`;
  const { client } = await workspace();
  const { data, error } = await client.from("project_updates").delete().eq("id", updateId).eq("project_id", id).select("id").maybeSingle();
  if (error || !data) {
    if (error) console.error("Could not delete project update.", error);
    fail(path, "Could not delete this update.");
  }
  revalidatePath(path);
  redirect(`${path}?saved=removed`);
}

export async function deleteProject(form: FormData) {
  const id = String(form.get("id") || "");
  if (!uuid.test(id)) fail("/projects", "Invalid project.");
  const { client, user } = await workspace();
  const { data, error } = await client.from("projects").delete().eq("id", id).eq("user_id", user.id).select("id").maybeSingle();
  if (error || !data) {
    if (error) console.error("Could not delete project.", error);
    fail(`/projects/${id}`, "Could not delete this project.");
  }
  revalidatePath("/projects");
  revalidatePath("/");
  redirect("/projects?deleted=1");
}
