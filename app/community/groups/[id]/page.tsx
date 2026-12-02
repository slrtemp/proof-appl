import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CommunityNotice, CommunityShell, communityButton, communityInput } from "@/components/community-shell";
import { communityAction } from "@/lib/community-actions";
import { requireViewer } from "@/lib/viewer";

type Person = { id: string; username: string; is_public: boolean };
type Post = { id: string; author_id: string; body: string; created_at: string };
type Member = { user_id: string; joined_at: string };

export default async function GroupPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; done?: string; page?: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  const state = await searchParams;
  const parsedPage = Number(state.page ?? "1");
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 && parsedPage <= 10000 ? parsedPage : 1;
  const offset = (page - 1) * 100;
  const { client, user } = await requireViewer(`/community/groups/${id}`);
  const [groupResult, membershipResult, postsResult, membersResult, peopleResult] = await Promise.all([
    client.from("community_groups").select("id,name,description,category,owner_id").eq("id", id).maybeSingle(),
    client.from("community_group_members").select("user_id").eq("group_id", id).eq("user_id", user.id).maybeSingle(),
    client.from("community_posts").select("id,author_id,body,created_at").eq("group_id", id).order("created_at", { ascending: false }).order("id", { ascending: false }).range(offset, offset + 100),
    client.from("community_group_members").select("user_id,joined_at").eq("group_id", id).order("joined_at"),
    client.rpc("community_related_people"),
  ]);
  const error = groupResult.error || membershipResult.error || postsResult.error || membersResult.error || peopleResult.error;
  if (error) { console.error("Could not load group.", error); throw new Error("Could not load this group. Please try again."); }
  const group = groupResult.data;
  if (!group) notFound();
  const member = Boolean(membershipResult.data);
  const owner = group.owner_id === user.id;
  const postResults = (postsResult.data ?? []) as Post[];
  const posts = postResults.slice(0, 100);
  const members = (membersResult.data ?? []) as Member[];
  const people = (peopleResult.data ?? []) as Person[];
  const person = (personId: string) => people.find(item => item.id === personId);
  const path = `/community/groups/${id}`;
  return <CommunityShell><main className="mx-auto max-w-[1080px] px-5 py-10 sm:px-8 sm:py-14">
    <Link href="/community" className="inline-flex items-center gap-2 text-xs text-muted hover:text-white"><ArrowLeft size={14}/> All groups</Link>
    <header className="mt-8 flex flex-wrap items-end justify-between gap-5 border-b border-white/[0.08] pb-8"><div><p className="text-[11px] uppercase tracking-[0.16em] text-indigo-200">{group.category === "other" ? "Community group" : group.category}</p><h1 className="mt-3 break-words font-serif text-4xl sm:text-5xl">{group.name}</h1><p className="mt-4 max-w-xl break-words text-sm leading-6 text-muted">{group.description}</p></div>{!owner && <form action={communityAction}><input type="hidden" name="action" value={member ? "leave" : "join"}/><input type="hidden" name="id" value={id}/><input type="hidden" name="return_to" value={path}/><button className={`${communityButton} ${member ? "" : "bg-indigo-300/15"}`}>{member ? "Leave group" : "Join group"}</button></form>}</header>
    <CommunityNotice error={state.error} done={state.done}/>
    {!member ? <div className="mt-10 rounded-[24px] border border-white/[0.08] bg-[#15151c] p-8"><h2 className="font-serif text-3xl">Come on in.</h2><p className="mt-3 max-w-lg text-sm leading-7 text-muted">Join to see the conversation and share your own progress. Group posts are only visible to members.</p></div> : <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_250px]"><div>
      <form action={communityAction} className="rounded-[22px] border border-white/[0.08] bg-[#15151c] p-5"><input type="hidden" name="action" value="post"/><input type="hidden" name="id" value={id}/><input type="hidden" name="return_to" value={path}/><label htmlFor="post" className="text-sm font-medium">What&apos;s happening?</label><textarea className={`${communityInput} mt-3 min-h-28`} id="post" name="body" maxLength={2000} required placeholder="Share a thought, a question, or a little progress..."/><div className="mt-3 flex justify-end"><button className={`${communityButton} bg-indigo-300/15`}>Share with group</button></div></form>
      <section className="mt-8"><h2 className="font-serif text-2xl">The conversation.</h2>{posts.length ? <div className="mt-4 space-y-3">{posts.map(post => { const author = person(post.author_id); return <article className="rounded-[20px] border border-white/[0.08] bg-[#131319] p-5" key={post.id}><div className="flex flex-wrap items-center justify-between gap-2"><div>{author?.is_public ? <Link className="text-sm font-medium hover:text-indigo-200" href={`/${author.username}`}>@{author.username}</Link> : <span className="text-sm font-medium">@{author?.username ?? "member"}</span>}<time className="ml-3 text-xs text-muted" dateTime={post.created_at}>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(post.created_at))}</time></div>{(owner || post.author_id === user.id) && <form action={communityAction}><input type="hidden" name="action" value="remove-post"/><input type="hidden" name="id" value={post.id}/><input type="hidden" name="return_to" value={path}/><button className="text-xs text-muted hover:text-red-200">Remove</button></form>}</div><p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7">{post.body}</p><details className="mt-4"><summary className="cursor-pointer text-xs text-muted hover:text-white">Report post</summary><form action={communityAction} className="mt-3 space-y-2"><input type="hidden" name="action" value="report"/><input type="hidden" name="id" value={post.id}/><input type="hidden" name="return_to" value={path}/><label className="sr-only" htmlFor={`report-${post.id}`}>Why are you reporting this post?</label><textarea className={communityInput} id={`report-${post.id}`} name="reason" minLength={10} maxLength={1000} required placeholder="Tell the Proof team what happened (at least 10 characters)."/><button className={communityButton}>Send report</button></form></details></article>; })}</div> : <p className="mt-4 text-sm text-muted">A fresh start. Be the first to share something.</p>}</section>
      {(page > 1 || postResults.length > 100) && <nav aria-label="Conversation pages" className="mt-6 flex gap-4 text-xs text-indigo-200">{page > 1 && <Link href={`${path}?page=${page - 1}`}>← Newer posts</Link>}{postResults.length > 100 && <Link href={`${path}?page=${page + 1}`}>Older posts →</Link>}</nav>}
    </div><aside><h2 className="text-sm font-medium">Members <span className="text-muted">· {members.length}</span></h2><p className="mt-2 text-xs leading-5 text-muted">Posts are visible to everyone who joins this group. Removed members can rejoin.</p><div className="mt-4 space-y-2">{members.map(item => { const memberPerson = person(item.user_id); return <div key={item.user_id} className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] py-3"><span className="break-all text-xs">@{memberPerson?.username ?? "member"} {item.user_id === group.owner_id && <span className="text-indigo-200">· owner</span>}</span>{owner && item.user_id !== user.id && <form action={communityAction}><input type="hidden" name="action" value="remove-member"/><input type="hidden" name="id" value={id}/><input type="hidden" name="user_id" value={item.user_id}/><input type="hidden" name="return_to" value={path}/><button className="text-xs text-muted hover:text-red-200">Remove</button></form>}</div>; })}</div></aside></div>}
  </main></CommunityShell>;
}
