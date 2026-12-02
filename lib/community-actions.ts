"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireViewer } from "@/lib/viewer";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function communityAction(form: FormData) {
  const action = String(form.get("action") || "");
  const id = String(form.get("id") || "");
  const userId = String(form.get("user_id") || "");
  const requestedPath = String(form.get("return_to") || "/community");
  const path = /^\/community(?:\/groups\/[0-9a-f-]{36})?$/i.test(requestedPath) || /^\/projects\/[0-9a-f-]{36}$/i.test(requestedPath) ? requestedPath : "/community";
  const { client } = await requireViewer();
  let result;
  switch (action) {
    case "request":
      if (!uuid.test(id)) break;
      result = await client.rpc("community_request_connection", { target_user: id });
      break;
    case "accept-connection":
    case "decline-connection":
      if (!uuid.test(id)) break;
      result = await client.rpc("community_respond_connection", { connection_id: id, accept_request: action === "accept-connection" });
      break;
    case "remove-connection":
      if (!uuid.test(id)) break;
      result = await client.rpc("community_remove_connection", { connection_id: id });
      break;
    case "create-group":
      result = await client.rpc("community_create_group", { group_name: String(form.get("name") || ""), group_description: String(form.get("description") || "") });
      break;
    case "join":
    case "leave":
      if (!uuid.test(id)) break;
      result = await client.rpc(action === "join" ? "community_join_group" : "community_leave_group", { target_group: id });
      break;
    case "remove-member":
      if (!uuid.test(id) || !uuid.test(userId)) break;
      result = await client.rpc("community_remove_member", { target_group: id, target_user: userId });
      break;
    case "post":
      if (!uuid.test(id)) break;
      result = await client.rpc("community_add_post", { target_group: id, post_body: String(form.get("body") || "") });
      break;
    case "remove-post":
      if (!uuid.test(id)) break;
      result = await client.rpc("community_remove_post", { target_post: id });
      break;
    case "report":
      if (!uuid.test(id)) break;
      result = await client.rpc("community_report_post", { target_post: id, report_reason: String(form.get("reason") || "") });
      break;
    case "invite":
      if (!uuid.test(id) || !uuid.test(userId)) break;
      result = await client.rpc("community_invite_collaborator", { target_project: id, target_user: userId });
      break;
    case "accept-invite":
    case "decline-invite":
      if (!uuid.test(id)) break;
      result = await client.rpc("community_respond_project_invite", { target_project: id, accept_invite: action === "accept-invite" });
      break;
    case "remove-collaborator":
      if (!uuid.test(id) || !uuid.test(userId)) break;
      result = await client.rpc("community_remove_collaborator", { target_project: id, target_user: userId });
      break;
  }
  if (!result) redirect(`${path}?error=${encodeURIComponent("Invalid community action.")}`);
  if (result.error) {
    console.error("Community action failed.", action, result.error);
    const message = result.error.code === "23505" ? "This request or invitation already exists." :
      result.error.message.includes("Pro is required") ? "Pro is required to create a group." :
      "Could not complete that action. Please check your input and try again.";
    redirect(`${path}?error=${encodeURIComponent(message)}`);
  }
  revalidatePath("/community");
  revalidatePath("/projects");
  revalidatePath(path);
  if (action === "create-group" && typeof result.data === "string" && uuid.test(result.data)) redirect(`/community/groups/${result.data}`);
  redirect(`${path}?done=${encodeURIComponent(action)}`);
}
