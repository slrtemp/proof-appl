"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChefHat, CircleDollarSign, Code2, Footprints, LockKeyhole, Plus, Search, Send, Sparkles, Users, X, type LucideIcon } from "lucide-react";

type Person = {
  username: string;
  name: string;
  initials: string;
  about: string;
  lane: string;
  color: string;
  recent: string;
};

type Group = {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
  note: string;
};

type Connection = "none" | "requested" | "incoming" | "connected";
type Post = { id: string; author: string; body: string };
type Section = "discover" | "people" | "groups";

const people: Person[] = [
  { username: "maya.makes", name: "Maya Chen", initials: "MC", about: "Building thoughtful little things for the web.", lane: "Developing", color: "#bfc2ff", recent: "Finally shared the first version of a project I care about." },
  { username: "theo.cooks", name: "Theo Morgan", initials: "TM", about: "Home cook, recipe tinkerer, enthusiastic taste tester.", lane: "Cooking", color: "#f0c8ab", recent: "Made the pasta recipe again and got the sauce just right." },
  { username: "nina.moves", name: "Nina Ellis", initials: "NE", about: "Finding joy in the miles, one run at a time.", lane: "Running", color: "#bed9b8", recent: "Went for a slow morning run, even when I almost stayed in." },
  { username: "jordan.notes", name: "Jordan Lee", initials: "JL", about: "Learning in public, from markets to creative work.", lane: "Markets", color: "#f1d899", recent: "Wrote down what I learned from this week's market research." },
];

const initialGroups: Group[] = [
  { id: "cooking", name: "The Kitchen Table", description: "Recipes, experiments, and the joy of making something good.", icon: ChefHat, color: "#f0c8ab", note: "Cooking" },
  { id: "developing", name: "Dev Studio", description: "A place for code, curious ideas, and works in progress.", icon: Code2, color: "#c5c6ff", note: "Developing" },
  { id: "running", name: "The Running Club", description: "Every pace, every distance, every reason to show up.", icon: Footprints, color: "#bfdbb5", note: "Running" },
  { id: "markets", name: "Market Notes", description: "Share research and learning about the markets, not financial advice.", icon: CircleDollarSign, color: "#eddb9b", note: "Stock market" },
];

const initialPosts: Record<string, Post[]> = {
  cooking: [{ id: "c1", author: "Theo Morgan", body: "Tried a new pasta sauce tonight. Small tweaks, much better result." }],
  developing: [{ id: "d1", author: "Maya Chen", body: "A little progress on my side project: the first screen is finally working." }],
  running: [{ id: "r1", author: "Nina Ellis", body: "Easy miles this morning. It felt good just to get out the door." }],
  markets: [{ id: "m1", author: "Jordan Lee", body: "Started a journal for the questions I want to research this week." }],
};

function Avatar({ person, large = false }: { person: Person; large?: boolean }) {
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-[17px] font-semibold text-[#20202a] ${large ? "size-16 text-lg" : "size-11 text-xs"}`} style={{ backgroundColor: person.color }}>{person.initials}</span>;
}

export function CommunityPreview() {
  const [section, setSection] = useState<Section>("discover");
  const [query, setQuery] = useState("");
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);
  const [connections, setConnections] = useState<Record<string, Connection>>({ "maya.makes": "connected", "nina.moves": "incoming" });
  const [projectInvites, setProjectInvites] = useState<string[]>([]);
  const [groups, setGroups] = useState(initialGroups);
  const [joined, setJoined] = useState<string[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [posts, setPosts] = useState(initialPosts);
  const [postBody, setPostBody] = useState("");
  const [samplePlan, setSamplePlan] = useState<"free" | "pro">("free");
  const [showCreate, setShowCreate] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [notice, setNotice] = useState("");

  const filteredPeople = useMemo(() => {
    const term = query.trim().toLowerCase().replace(/^@/, "");
    return people.filter((person) => person.username.toLowerCase().includes(term) || person.name.toLowerCase().includes(term));
  }, [query]);
  const person = people.find((item) => item.username === selectedPerson);
  const group = groups.find((item) => item.id === selectedGroup);

  function changeSection(next: Section) {
    setSection(next);
    setSelectedPerson(null);
    setSelectedGroup(null);
    setPostBody("");
    setNotice("");
  }

  function setConnection(username: string, value: Connection) {
    setConnections((current) => ({ ...current, [username]: value }));
    setNotice(value === "connected" ? "Sample request accepted in this preview." : value === "requested" ? "Sample request sent in this preview." : "Sample request removed.");
  }

  function toggleGroup(id: string) {
    const wasJoined = joined.includes(id);
    setJoined((current) => wasJoined ? current.filter((item) => item !== id) : [...current, id]);
    setNotice(wasJoined ? "You left this sample group." : "You joined this sample group.");
  }

  function addPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = postBody.trim();
    if (!group || !body || !joined.includes(group.id)) return;
    setPosts((current) => ({ ...current, [group.id]: [{ id: crypto.randomUUID(), author: "You (sample)", body }, ...(current[group.id] ?? [])] }));
    setPostBody("");
    setNotice("Added to this preview only.");
  }

  function createGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = groupName.trim();
    if (samplePlan !== "pro" || !name) return;
    const id = crypto.randomUUID();
    setGroups((current) => [...current, { id, name, description: "A new space for people to share their progress.", icon: Sparkles, color: "#c5c6ff", note: "Your sample group" }]);
    setJoined((current) => [...current, id]);
    setGroupName("");
    setShowCreate(false);
    setSelectedGroup(id);
    setNotice("Sample group created in this preview only.");
  }

  return (
    <main className="mx-auto max-w-[1180px] px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-indigo-200/15 bg-indigo-300/[0.06] px-4 py-3 text-xs leading-5 text-indigo-100/85" role="note">
        <span><strong>Interactive concept.</strong> People and activity are fictional. Nothing is sent or saved; refresh to reset.</span>
        <span className="text-indigo-200/65">Proof community preview</span>
      </div>

      <header className="relative overflow-hidden border-b border-white/[0.08] pb-8 pt-10 sm:pb-10 sm:pt-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 top-0 size-56 rounded-full bg-indigo-400/[0.08] blur-3xl" />
        <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.17em] text-indigo-200/75">A little more connected / Proof community</p>
            <h1 className="mt-4 max-w-2xl font-serif text-[39px] leading-[1.05] tracking-[-0.035em] sm:text-[62px]">Whatever you&apos;re working on,<br /><em className="text-indigo-200">you&apos;re not alone.</em></h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-[#aaaab9] sm:text-base">Find your people, share the little wins, and make room for what you&apos;re becoming. There&apos;s a place for your kind of progress here.</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted"><div className="flex -space-x-2">{people.slice(0, 3).map((item) => <span className="grid size-9 place-items-center rounded-full border-2 border-background text-[9px] font-semibold text-[#24242d]" key={item.username} style={{ backgroundColor: item.color }}>{item.initials}</span>)}</div><span>Different journeys.<br /><span className="text-foreground">A little more together.</span></span></div>
        </div>
      </header>

      <nav className="flex flex-wrap gap-x-6 border-b border-white/[0.08]" aria-label="Community preview sections">
        {([["discover", "Discover"], ["people", "Find people"], ["groups", "Proof Groups"]] as const).map(([id, label]) => <button aria-current={section === id ? "page" : undefined} className={`min-h-14 border-b-2 text-sm transition-colors ${section === id ? "border-indigo-200 text-foreground" : "border-transparent text-muted hover:text-foreground"}`} key={id} onClick={() => changeSection(id)} type="button">{label}</button>)}
      </nav>

      {notice && <p className="mt-5 rounded-control border border-indigo-200/15 bg-indigo-300/[0.05] px-4 py-3 text-xs text-indigo-100" role="status">{notice}</p>}

      {section === "discover" && (
        <div className="space-y-12 pt-9 sm:space-y-16">
          <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]" aria-labelledby="discover-title">
            <div className="relative overflow-hidden rounded-[26px] border border-indigo-200/15 bg-[#191925] p-6 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-indigo-200/75">Meet your people</p>
              <h2 className="mt-4 max-w-md font-serif text-3xl leading-tight sm:text-[40px]" id="discover-title">Good things grow<br /><em className="text-indigo-200">in good company.</em></h2>
              <p className="mt-4 max-w-sm text-sm leading-6 text-muted">Search by username, connect with someone, and find new ways to make progress together.</p>
              <button className="mt-6 inline-flex min-h-11 items-center gap-3 rounded-full bg-[#d7d9ff] px-5 text-sm font-semibold text-[#24243c] hover:bg-white" onClick={() => changeSection("people")} type="button">Find people <ArrowRight size={15} /></button>
            </div>
            <div className="rounded-[26px] border border-white/[0.08] bg-surface p-6 sm:p-8">
              <div className="flex items-center justify-between"><p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-muted">A few familiar faces</p><Users className="text-indigo-200/70" size={18} /></div>
              <div className="mt-5 space-y-4">{people.slice(0, 3).map((item) => <button className="flex w-full items-center gap-3 text-left" key={item.username} onClick={() => { changeSection("people"); setSelectedPerson(item.username); }} type="button"><Avatar person={item} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{item.name}</span><span className="block truncate text-xs text-muted">@{item.username}</span></span><ArrowUpRight className="text-muted" size={15} /></button>)}</div>
              <p className="mt-5 border-t border-white/[0.08] pt-4 text-[11px] text-muted">Fictional people for this preview.</p>
            </div>
          </section>
          <section aria-labelledby="discover-groups">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-indigo-200/75">Find your corner</p><h2 className="mt-2 font-serif text-3xl sm:text-4xl" id="discover-groups">There&apos;s a group for that.</h2><p className="mt-2 text-sm leading-6 text-muted">A kitchen, a running trail, a side project. All progress belongs.</p></div><button className="inline-flex min-h-11 items-center gap-2 text-sm text-indigo-200 hover:text-white" onClick={() => changeSection("groups")} type="button">Explore all groups <ArrowRight size={15} /></button></div>
            <GroupGrid groups={groups} joined={joined} onOpen={(id) => { changeSection("groups"); setSelectedGroup(id); }} />
          </section>
        </div>
      )}

      {section === "people" && (
        <section className="pt-9" aria-label="Find people">
          {person ? (
            <div className="mx-auto max-w-3xl">
              <button className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-foreground" onClick={() => { setSelectedPerson(null); setNotice(""); }} type="button"><ArrowLeft size={15} /> Back to people</button>
              <div className="mt-4 rounded-[26px] border border-white/[0.08] bg-surface p-6 sm:p-8">
                <div className="flex flex-wrap items-start gap-4"><Avatar person={person} large /><div className="min-w-0 flex-1"><p className="text-[11px] uppercase tracking-[0.14em] text-indigo-200/75">Sample profile / {person.lane}</p><h2 className="mt-2 break-words text-2xl font-medium">{person.name}</h2><p className="mt-1 text-sm text-muted">@{person.username}</p></div><ConnectionButton connection={connections[person.username] ?? "none"} onChange={(value) => setConnection(person.username, value)} /></div>
                <p className="mt-5 text-sm leading-6 text-[#c5c5d0]">{person.about}</p>
                <div className="mt-7 border-t border-white/[0.08] pt-6"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">A recent small win</p><p className="mt-3 text-sm leading-6">{person.recent}</p></div>
                <div className="mt-7 rounded-[18px] border border-white/[0.08] bg-[#17171e] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-medium">Make something together</p><p className="mt-1 max-w-md text-xs leading-5 text-muted">Invite a connection to a sample shared project. No real invitation is sent.</p></div><Sparkles className="text-indigo-200/70" size={18} /></div><div className="mt-4 flex flex-wrap items-center gap-3"><span className="rounded-full border border-white/[0.08] px-3 py-2 text-xs text-muted">Project: A little idea</span><button className="min-h-10 rounded-full border border-indigo-200/20 px-4 text-xs font-medium text-indigo-200 hover:bg-indigo-200/[0.06] disabled:cursor-not-allowed disabled:opacity-50" disabled={connections[person.username] !== "connected" || projectInvites.includes(person.username)} onClick={() => { setProjectInvites((current) => [...current, person.username]); setNotice("Sample project invitation added to this preview."); }} type="button">{projectInvites.includes(person.username) ? "Sample invite sent" : "Invite to project"}</button></div>{connections[person.username] !== "connected" && <p className="mt-2 text-xs text-muted">Connect first to try an invitation.</p>}</div>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-indigo-200/75">People on Proof</p><h2 className="mt-2 font-serif text-3xl sm:text-4xl" id="people-title">Find your people.</h2><p className="mt-2 text-sm leading-6 text-muted">Search sample usernames and try a connection request.</p></div></div>
              <label className="relative mt-6 block max-w-xl"><span className="sr-only">Search sample people by username or name</span><Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} /><input className="min-h-14 w-full rounded-[16px] border border-white/[0.1] bg-[#15151c] pl-12 pr-4 text-sm text-foreground placeholder:text-muted focus:border-indigo-300/50 focus:outline-none focus:ring-2 focus:ring-indigo-400/20" onChange={(event) => setQuery(event.target.value)} placeholder="Search a name or @username" type="search" value={query} /></label>
              <div className="mt-7 grid gap-3 md:grid-cols-2">{filteredPeople.map((item) => <article className="min-w-0 rounded-[20px] border border-white/[0.08] bg-surface p-5" key={item.username}><div className="flex items-start gap-3"><Avatar person={item} /><div className="min-w-0 flex-1"><button className="block max-w-full truncate text-left text-base font-medium hover:text-indigo-200" onClick={() => { setSelectedPerson(item.username); setNotice(""); }} type="button">{item.name}</button><p className="mt-1 truncate text-xs text-muted">@{item.username} · {item.lane}</p></div><ConnectionButton connection={connections[item.username] ?? "none"} onChange={(value) => setConnection(item.username, value)} /></div><p className="mt-4 text-sm leading-6 text-muted">{item.about}</p><button className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-xs text-indigo-200 hover:text-white" onClick={() => { setSelectedPerson(item.username); setNotice(""); }} type="button">View sample profile <ArrowUpRight size={13} /></button></article>)}</div>
              {!filteredPeople.length && <div className="mt-7 rounded-[20px] border border-dashed border-white/10 p-8 text-sm text-muted">No sample people found. Try another name or username.</div>}
            </div>
          )}
        </section>
      )}

      {section === "groups" && (
        <section className="pt-9" aria-label="Proof Groups">
          {group ? (
            <div className="mx-auto max-w-3xl">
              <button className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-foreground" onClick={() => { setSelectedGroup(null); setPostBody(""); setNotice(""); }} type="button"><ArrowLeft size={15} /> All groups</button>
              <div className="mt-4 rounded-[26px] border border-white/[0.08] bg-surface p-6 sm:p-8"><GroupIcon group={group} /><p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-200/75">Proof Groups / {group.note}</p><h2 className="mt-2 break-words font-serif text-3xl sm:text-4xl">{group.name}</h2><p className="mt-3 max-w-lg text-sm leading-6 text-muted">{group.description}</p><button className={`mt-5 min-h-11 rounded-full px-5 text-sm font-medium ${joined.includes(group.id) ? "border border-white/15 text-foreground hover:bg-white/[0.04]" : "bg-[#d7d9ff] text-[#24243c] hover:bg-white"}`} onClick={() => toggleGroup(group.id)} type="button">{joined.includes(group.id) ? "Leave sample group" : "Join sample group"}</button></div>
              <div className="mt-8"><h3 className="text-lg font-medium">The group table</h3><p className="mt-1 text-sm text-muted">A little space to share what&apos;s moving forward.</p>
                {joined.includes(group.id) ? <form className="mt-5 rounded-[18px] border border-white/[0.08] bg-surface p-4" onSubmit={addPost}><label className="sr-only" htmlFor="sample-post">Share a sample update</label><textarea className="min-h-24 w-full resize-y rounded-control border border-white/[0.08] bg-background p-3 text-sm focus:border-indigo-300/50 focus:outline-none focus:ring-2 focus:ring-indigo-400/20" id="sample-post" maxLength={280} onChange={(event) => setPostBody(event.target.value)} placeholder="What moved forward for you?" value={postBody} /><div className="mt-2 flex items-center justify-between"><span className="text-xs text-muted">{postBody.length}/280 · Preview only</span><button className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#d7d9ff] px-4 text-xs font-semibold text-[#24243c] disabled:opacity-50" disabled={!postBody.trim()} type="submit">Share sample <Send size={13} /></button></div></form> : <p className="mt-5 rounded-[18px] border border-dashed border-white/10 p-4 text-xs leading-5 text-muted">Join this sample group to try sharing an update.</p>}
                <div className="mt-4 space-y-3">{(posts[group.id] ?? []).map((post) => <article className="rounded-[18px] border border-white/[0.08] bg-surface p-5" key={post.id}><p className="text-xs font-medium text-indigo-200">{post.author} <span className="font-normal text-muted">· sample</span></p><p className="mt-2 break-words text-sm leading-6">{post.body}</p></article>)}</div>
              </div>
            </div>
          ) : (
            <div><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-indigo-200/75">A place for every kind of progress</p><h2 className="mt-2 font-serif text-3xl sm:text-4xl" id="groups-title">Proof Groups.</h2><p className="mt-2 max-w-lg text-sm leading-6 text-muted">Find your corner, meet people on a similar journey, and share the small wins.</p></div><div className="rounded-full border border-indigo-200/15 bg-indigo-200/[0.05] px-4 py-2 text-xs text-indigo-100">✳ Your people, your pace</div></div>
              <GroupGrid groups={groups} joined={joined} onOpen={(id) => { setSelectedGroup(id); setNotice(""); }} />
              <div className="mt-10 rounded-[24px] border border-indigo-200/15 bg-[#181822] p-6 sm:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-200/75">A little more room / Pro concept</p><h3 className="mt-3 font-serif text-2xl">Make a space of your own.</h3><p className="mt-2 max-w-lg text-sm leading-6 text-muted">The idea: everyone can join designated groups; Pro members can create a group around a shared interest.</p></div><LockKeyhole className="text-indigo-200/70" size={20} /></div>
                <div className="mt-5 flex flex-wrap items-center gap-3"><label className="text-xs text-muted" htmlFor="sample-plan">Try a sample plan</label><select className="min-h-10 rounded-control border border-white/[0.1] bg-background px-3 text-xs text-foreground" id="sample-plan" onChange={(event) => { setSamplePlan(event.target.value === "pro" ? "pro" : "free"); setShowCreate(false); }} value={samplePlan}><option value="free">Free (sample)</option><option value="pro">Pro (sample)</option></select><button className="inline-flex min-h-10 items-center gap-2 rounded-full border border-indigo-200/20 px-4 text-xs font-medium text-indigo-200 disabled:cursor-not-allowed disabled:opacity-50" disabled={samplePlan !== "pro"} onClick={() => setShowCreate((current) => !current)} type="button"><Plus size={14} /> Create a sample group</button></div>
                {samplePlan === "free" && <p className="mt-3 text-xs leading-5 text-muted">Choose the sample Pro plan to try group creation. This does not change your real plan.</p>}
                {showCreate && samplePlan === "pro" && <form className="mt-4 flex flex-wrap gap-2" onSubmit={createGroup}><label className="sr-only" htmlFor="sample-group-name">Sample group name</label><input className="min-h-11 min-w-0 flex-1 rounded-control border border-white/10 bg-background px-3 text-sm focus:border-indigo-300/50 focus:outline-none focus:ring-2 focus:ring-indigo-400/20" id="sample-group-name" maxLength={60} onChange={(event) => setGroupName(event.target.value)} placeholder="Give your group a name" value={groupName} /><button className="min-h-11 rounded-control bg-[#d7d9ff] px-4 text-sm font-medium text-[#24243c] disabled:opacity-50" disabled={!groupName.trim()} type="submit">Create sample</button></form>}
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

function GroupIcon({ group }: { group: Group }) {
  const Icon = group.icon;
  return <span className="grid size-12 place-items-center rounded-[15px]" style={{ backgroundColor: `${group.color}20`, color: group.color }}><Icon size={20} /></span>;
}

function GroupGrid({ groups, joined, onOpen }: { groups: Group[]; joined: string[]; onOpen: (id: string) => void }) {
  return <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{groups.map((group) => <button className="group flex min-h-[220px] min-w-0 flex-col items-start rounded-[22px] border border-white/[0.08] bg-surface p-5 text-left transition-colors hover:border-indigo-200/25 hover:bg-[#17171d]" key={group.id} onClick={() => onOpen(group.id)} type="button"><div className="flex w-full items-start justify-between gap-2"><GroupIcon group={group} />{joined.includes(group.id) && <span className="rounded-full border border-indigo-200/15 px-2.5 py-1 text-[10px] text-indigo-200">Joined</span>}</div><span className="mt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{group.note}</span><span className="mt-1 break-words text-lg font-medium">{group.name}</span><span className="mt-2 text-xs leading-5 text-muted">{group.description}</span><span className="mt-auto inline-flex items-center gap-2 pt-4 text-xs text-indigo-200">Explore group <ArrowUpRight size={13} /></span></button>)}</div>;
}

function ConnectionButton({ connection, onChange }: { connection: Connection; onChange: (value: Connection) => void }) {
  if (connection === "connected") return <span className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-emerald-200/15 px-3 text-xs text-emerald-200"><Check size={13} /> Connected</span>;
  if (connection === "incoming") return <span className="flex flex-wrap gap-2"><button className="inline-flex min-h-10 items-center gap-1 rounded-full bg-[#d7d9ff] px-3 text-xs font-medium text-[#24243c]" onClick={() => onChange("connected")} type="button"><ArrowDownLeft size={13} /> Accept</button><button aria-label="Decline sample connection request" className="grid size-10 place-items-center rounded-full border border-white/10 text-muted hover:text-foreground" onClick={() => onChange("none")} type="button"><X size={15} /></button></span>;
  return <button className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/10 px-3 text-xs font-medium text-indigo-200 hover:border-indigo-200/30" onClick={() => onChange(connection === "requested" ? "none" : "requested")} type="button">{connection === "requested" ? <><Check size={13} /> Requested · Undo</> : <><Plus size={13} /> Connect</>}</button>;
}
