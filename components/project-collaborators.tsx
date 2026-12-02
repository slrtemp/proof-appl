import { communityAction } from "@/lib/community-actions";
import { requireViewer } from "@/lib/viewer";

type Person = { id: string; username: string };
type Connection = { requester_id: string; recipient_id: string };
type Collaborator = { user_id: string; status: string };

export async function ProjectCollaborators({ projectId }: { projectId: string }) {
  const { client, user } = await requireViewer();
  const [connections, people, collaborators] = await Promise.all([
    client.from("community_connections").select("requester_id,recipient_id").eq("status", "accepted"),
    client.rpc("community_related_people"),
    client.from("project_collaborators").select("user_id,status").eq("project_id", projectId),
  ]);
  const error = connections.error || people.error || collaborators.error;
  if (error) { console.error("Could not load project collaborators.", error); throw new Error("Could not load collaborators."); }
  const members = (people.data ?? []) as Person[];
  const existing = (collaborators.data ?? []) as Collaborator[];
  const available = ((connections.data ?? []) as Connection[])
    .map(connection => connection.requester_id === user.id ? connection.recipient_id : connection.requester_id)
    .filter(id => !existing.some(item => item.user_id === id));
  const name = (id: string) => members.find(person => person.id === id)?.username ?? "member";
  return <section className="mt-8 rounded-card border border-white/[0.08] bg-surface p-5"><h2 className="text-sm font-medium">Collaborators</h2><p className="mt-2 text-xs leading-5 text-muted">Invite a connection to edit this project and its updates. Only you can publish, delete, or manage invitations.</p>
    {existing.length > 0 && <div className="mt-4 space-y-3">{existing.map(item => <div className="flex items-center justify-between gap-2 text-xs" key={item.user_id}><span>@{name(item.user_id)} · {item.status}</span><form action={communityAction}><input type="hidden" name="action" value="remove-collaborator"/><input type="hidden" name="id" value={projectId}/><input type="hidden" name="user_id" value={item.user_id}/><input type="hidden" name="return_to" value={`/projects/${projectId}`}/><button className="text-muted hover:text-red-200">Remove</button></form></div>)}</div>}
    {available.length ? <form action={communityAction} className="mt-4 space-y-3"><input type="hidden" name="action" value="invite"/><input type="hidden" name="id" value={projectId}/><input type="hidden" name="return_to" value={`/projects/${projectId}`}/><label className="sr-only" htmlFor="collaborator">Choose a connection</label><select className="w-full rounded-control border border-white/10 bg-background px-3 py-3 text-xs" id="collaborator" name="user_id" required><option value="">Choose a connection</option>{available.map(id => <option value={id} key={id}>@{name(id)}</option>)}</select><button className="min-h-10 rounded-control border border-white/10 px-4 text-xs">Send invitation</button></form> : <p className="mt-4 text-xs text-muted">Connect with people in the community to invite them.</p>}
  </section>;
}
