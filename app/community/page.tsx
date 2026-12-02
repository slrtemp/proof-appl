import Link from "next/link";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { CommunityNotice, CommunityShell, communityButton, communityInput } from "@/components/community-shell";
import { communityAction } from "@/lib/community-actions";
import { requireViewer } from "@/lib/viewer";
import { getUserSubscription, hasProAccess } from "@/lib/billing";

type Person = { id: string; username: string; full_name: string | null; is_public: boolean };
type Connection = { id: string; requester_id: string; recipient_id: string; status: "pending" | "accepted" };
type Group = { id: string; name: string; description: string; category: string; owner_id: string | null };
type Invite = { project_id: string; title: string; owner_id: string };

export default async function CommunityPage({ searchParams }: { searchParams: Promise<{ q?: string; error?: string; done?: string }> }) {
  const state = await searchParams;
  const term = (state.q ?? "").trim().slice(0, 32);
  const { client, user } = await requireViewer("/community");
  const [groups, memberships, connections, related, invites, search, subscription] = await Promise.all([
    client.from("community_groups").select("id,name,description,category,owner_id").order("created_at"),
    client.from("community_group_members").select("group_id").eq("user_id", user.id),
    client.from("community_connections").select("id,requester_id,recipient_id,status").order("created_at", { ascending: false }),
    client.rpc("community_related_people"),
    client.rpc("community_pending_project_invites"),
    term.length >= 2 ? client.rpc("community_search_people", { search_term: term }) : Promise.resolve({ data: [], error: null }),
    getUserSubscription(user.id),
  ]);
  const error = groups.error || memberships.error || connections.error || related.error || invites.error || search.error;
  if (error) { console.error("Could not load community.", error); throw new Error("Could not load the community. Please try again."); }
  const groupList = (groups.data ?? []) as Group[];
  const memberIds = new Set((memberships.data ?? []).map((m: { group_id: string }) => m.group_id));
  const connectionList = (connections.data ?? []) as Connection[];
  const people = (related.data ?? []) as Person[];
  const found = (search.data ?? []) as Person[];
  const pendingInvites = (invites.data ?? []) as Invite[];
  const name = (id: string) => people.find(person => person.id === id)?.username ?? "member";
  const isPro = hasProAccess(subscription);
  return <CommunityShell><main className="proof-page-enter mx-auto max-w-[1180px] px-5 py-10 sm:px-8 sm:py-14">
    <div className="proof-panel grid gap-8 rounded-[24px] border border-indigo-200/[0.12] p-6 sm:p-9 md:grid-cols-[1fr_auto] md:items-end">
      <div><p className="text-[11px] uppercase tracking-[0.18em] text-indigo-200">A space for every kind of progress</p><h1 className="mt-4 font-serif text-5xl leading-[1.05] sm:text-6xl">Better, <em className="text-indigo-200">together.</em></h1><p className="mt-4 max-w-xl text-sm leading-7 text-muted">Find your people, share what you&apos;re working on, and make room for the things that matter to you.</p></div>
      <Link className={`${communityButton} gap-2`} href="/projects">Your projects <ArrowRight size={14}/></Link>
    </div>
    <CommunityNotice error={state.error} done={state.done}/>
    {pendingInvites.length > 0 && <section className="mt-9"><h2 className="text-lg font-medium">Project invitations</h2><div className="mt-4 grid gap-3">{pendingInvites.map(invite => <div key={invite.project_id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200/15 bg-indigo-200/[0.05] p-5"><p className="text-sm"><strong>{name(invite.owner_id)}</strong> invited you to collaborate on <strong>{invite.title}</strong>.</p><div className="flex gap-2">{["accept-invite", "decline-invite"].map(action => <form action={communityAction} key={action}><input type="hidden" name="action" value={action}/><input type="hidden" name="id" value={invite.project_id}/><button className={communityButton}>{action === "accept-invite" ? "Accept" : "Decline"}</button></form>)}</div></div>)}</div></section>}
    <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.8fr)]">
      <section><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-[0.15em] text-indigo-200/70">Find your corner</p><h2 className="mt-2 font-serif text-3xl">Proof Groups.</h2><p className="mt-2 text-sm text-muted">Everyone is welcome. Conversations are visible to group members.</p></div></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">{groupList.map(group => <Link key={group.id} href={`/community/groups/${group.id}`} className="group min-w-0 rounded-[22px] border border-white/[0.08] bg-[#15151c] p-5 transition hover:border-indigo-200/30 hover:bg-[#1b1b25]"><div className="flex items-center justify-between gap-2"><span className="rounded-full bg-indigo-200/[0.08] px-3 py-1 text-[10px] uppercase tracking-wider text-indigo-200">{group.category === "other" ? "Community" : group.category}</span>{memberIds.has(group.id) && <span className="text-xs text-emerald-200">Joined</span>}</div><h3 className="mt-5 break-words text-lg font-medium">{group.name}</h3><p className="mt-2 min-h-12 break-words text-sm leading-6 text-muted">{group.description}</p><span className="mt-5 inline-flex items-center gap-2 text-xs text-indigo-200">Explore group <ArrowRight size={13}/></span></Link>)}</div>
        <details className="mt-5 rounded-2xl border border-white/[0.08] p-5"><summary className="cursor-pointer text-sm font-medium">Create your own group <span className="ml-1 text-xs text-indigo-200">Pro</span></summary>{isPro ? <form action={communityAction} className="mt-4 space-y-3"><input type="hidden" name="action" value="create-group"/><label className="sr-only" htmlFor="group-name">Group name</label><input className={communityInput} id="group-name" name="name" maxLength={60} required placeholder="Group name"/><label className="sr-only" htmlFor="group-description">Description</label><textarea className={communityInput} id="group-description" name="description" maxLength={500} placeholder="What brings your group together?"/><button className={`${communityButton} bg-indigo-300/10`}>Create group</button></form> : <p className="mt-4 text-sm leading-6 text-muted">Custom groups are part of Pro. Everyone can join the groups above. <Link className="text-indigo-200 underline" href="/pricing">Explore Pro</Link></p>}</details>
      </section>
      <section><p className="text-xs uppercase tracking-[0.15em] text-indigo-200/70">People, not numbers</p><h2 className="mt-2 font-serif text-3xl">Find your people.</h2><p className="mt-2 text-sm leading-6 text-muted">Search by username and send a connection request.</p><form className="mt-5 flex gap-2" action="/community"><label className="sr-only" htmlFor="person-search">Search usernames</label><input className={communityInput} id="person-search" name="q" defaultValue={term} maxLength={32} placeholder="Search a username" required minLength={2}/><button className={communityButton} aria-label="Search"><Search size={16}/></button></form>
        {term && <div className="mt-4 space-y-2"><p className="text-xs text-muted">{term.length < 2 ? "Enter at least two characters." : `${found.length} results`}</p>{found.map(person => { const existing = connectionList.find(c => c.requester_id === person.id || c.recipient_id === person.id); return <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] p-3" key={person.id}><div className="min-w-0"><p className="truncate text-sm">@{person.username}</p>{person.full_name && <p className="truncate text-xs text-muted">{person.full_name}</p>}</div><div className="flex gap-2">{person.is_public && <Link className={communityButton} href={`/${person.username}`}>Profile</Link>}{existing ? <span className="self-center text-xs text-muted">{existing.status === "accepted" ? "Connected" : "Pending"}</span> : <form action={communityAction}><input type="hidden" name="action" value="request"/><input type="hidden" name="id" value={person.id}/><button className={communityButton}>Connect</button></form>}</div></div>; })}</div>}
        <div className="mt-9 border-t border-white/[0.08] pt-6"><div className="flex items-center gap-2"><Sparkles size={15} className="text-indigo-200"/><h3 className="text-sm font-medium">Your connections</h3></div>{connectionList.length ? <div className="mt-4 space-y-2">{connectionList.map(connection => { const other = connection.requester_id === user.id ? connection.recipient_id : connection.requester_id; const incoming = connection.status === "pending" && connection.recipient_id === user.id; return <div key={connection.id} className="rounded-xl border border-white/[0.07] p-3"><div className="flex items-center justify-between gap-3"><span className="text-sm">@{name(other)}</span><span className="text-xs text-muted">{connection.status === "accepted" ? "Connected" : incoming ? "Request received" : "Request sent"}</span></div><div className="mt-3 flex flex-wrap gap-2">{(incoming ? ["accept-connection", "decline-connection"] : ["remove-connection"]).map(action => <form action={communityAction} key={action}><input type="hidden" name="action" value={action}/><input type="hidden" name="id" value={connection.id}/><button className={communityButton}>{action === "accept-connection" ? "Accept" : action === "decline-connection" ? "Decline" : connection.status === "pending" ? "Cancel request" : "Remove"}</button></form>)}</div></div>; })}</div> : <p className="mt-4 text-sm leading-6 text-muted">Your people will appear here once you connect.</p>}</div>
      </section>
    </div>
  </main></CommunityShell>;
}
