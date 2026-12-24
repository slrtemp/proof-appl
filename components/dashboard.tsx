"use client";

import Link from "next/link";
import type { CSSProperties, FormEvent, ReactNode, RefObject } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Award, Check, Plus, Sparkles, X, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProofTree } from "@/components/proof-tree";
import { getBuilderProgress } from "@/lib/gamification";
import { dateLabel, shiftDate } from "@/lib/streaks";
import { getDateKey } from "@/lib/dates";
import { buildWeeklyRecap, describeRecapComparison, formatRecapRange, lastCompletedWeekEnd, recapHighlight } from "@/lib/recap";
import type { Profile, Ship, ShipCategory } from "@/lib/types";
import { CATEGORIES, CATEGORY_COLORS } from "@/lib/types";
import type { Project } from "@/lib/projects";
import { dashboardStats, sparklinePath } from "@/lib/dashboard-stats";
import { DRAFT_SHIP_KEY, MAX_SHIP_LENGTH, parseDraftShip, type DraftShip } from "@/lib/draft-ship";

export function Dashboard({
  profile,
  initialShips,
  initialRestDays = [],
  isPro,
  hasBilling = false,
  billingNotice,
  timeZone = "UTC",
  todayKey,
  goal = "",
  goalError = null,
  recapAnswers = [],
  recapAnswersError = null,
  initialProjects = [],
  projectsError = null,
}: {
  goal?: string;
  goalError?: string | null;
  recapAnswers?: { week_start: string; answer: string }[];
  recapAnswersError?: string | null;
  profile: Profile;
  initialShips: Ship[];
  initialRestDays?: string[];
  isPro: boolean;
  hasBilling?: boolean;
  billingNotice?: string | null;
  timeZone?: string;
  todayKey?: string;
  initialProjects?: Project[];
  projectsError?: string | null;
}) {
  const [activeTimeZone, setActiveTimeZone] = useState(timeZone);
  const today = activeTimeZone === timeZone && todayKey ? todayKey : getDateKey(new Date(), activeTimeZone);
  const initialTodayShip = initialShips.find((ship) => ship.shipped_on === today);
  const [ships, setShips] = useState(initialShips);
  const [restDays, setRestDays] = useState(initialRestDays);
  const [body, setBody] = useState(initialTodayShip?.body ?? "");
  const [category, setCategory] = useState<ShipCategory | "">(initialTodayShip?.category ?? "");
  const [link, setLink] = useState(initialTodayShip?.link ?? "");
  const [toast, setToast] = useState("");
  const [confirmation, setConfirmation] = useState<string[] | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [restSubmitting, setRestSubmitting] = useState(false);
  const [showLink, setShowLink] = useState(Boolean(initialTodayShip?.link));
  const [showMoreShips, setShowMoreShips] = useState(false);
  const [selectedShipId, setSelectedShipId] = useState<string | null>(null);
  const [draftShip, setDraftShip] = useState<DraftShip | null>(null);
  const [draftApplied, setDraftApplied] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const formDateRef = useRef(today);

  useEffect(() => {
    let cancelled = false;
    try {
      const saved = window.localStorage.getItem(DRAFT_SHIP_KEY);
      if (!saved) return;
      const raw: unknown = JSON.parse(saved);
      const draft = parseDraftShip(raw);
      const id = raw && typeof raw === "object" && "id" in raw && typeof raw.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(raw.id) ? raw.id : crypto.randomUUID();
      const record = JSON.stringify({ ...draft, id });
      if (record !== saved) window.localStorage.setItem(DRAFT_SHIP_KEY, record);
      setDraftShip(draft);
      void fetch("/api/ships/import-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: record,
      }).then(async (response) => {
        const result = await response.json() as { ship?: Ship; error?: string };
        if (!response.ok || !result.ship) throw new Error(result.error || "Your test ship could not be saved. Refresh to retry.");
        let sameDraft = false;
        try {
          sameDraft = window.localStorage.getItem(DRAFT_SHIP_KEY) === record;
          if (sameDraft) window.localStorage.removeItem(DRAFT_SHIP_KEY);
        } catch (storageError) {
          console.error("Could not remove the imported test ship.", storageError);
          if (!cancelled) setError("Your test ship was saved, but this browser could not clear its local draft.");
        }
        if (cancelled) return;
        const ship = result.ship;
        setShips((current) => [ship, ...current.filter((item) => item.id !== ship.id && item.shipped_on !== ship.shipped_on)]);
        if (!initialTodayShip && ship.shipped_on === today) {
          setBody((current) => current || ship.body);
          setCategory((current) => current || ship.category);
        }
        if (sameDraft) {
          setDraftShip(null);
          setDraftApplied(false);
        }
        setToast("Your test ship was saved.");
      }).catch((importError: unknown) => {
        if (cancelled) return;
        console.error("Could not import the test ship.", importError);
        setError(importError instanceof Error ? importError.message : "Your test ship could not be saved. Refresh to retry.");
      });
    } catch (storageError) {
      console.error("Could not read the test ship.", storageError);
      setError("Your test ship could not be read from browser storage.");
    }
    return () => { cancelled = true; };
    // The form starts from the server snapshot; do not overwrite later edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!browserTimeZone || browserTimeZone === activeTimeZone) return;
    // Switching days mid-session would orphan an entry already saved under the stored timezone's date.
    const savedToday = todayKey && initialShips.some((ship) => ship.shipped_on === todayKey);
    if (savedToday && getDateKey(new Date(), browserTimeZone) !== todayKey) return;
    let cancelled = false;
    void fetch("/api/profile/timezone", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timeZone: browserTimeZone }),
    }).then(async (response) => {
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        throw new Error(result.error || "Your timezone could not be updated.");
      }
      if (!cancelled) {
        setActiveTimeZone(browserTimeZone);
      }
    }).catch((timezoneError: unknown) => {
      console.error("Could not synchronize the Proof timezone.", timezoneError);
      if (!cancelled) setError(timezoneError instanceof Error ? timezoneError.message : "Your timezone could not be updated.");
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per timezone change using the server snapshot
  }, [activeTimeZone]);

  useEffect(() => {
    if (formDateRef.current === today) return;
    formDateRef.current = today;
    const todayShip = ships.find((ship) => ship.shipped_on === today);
    if (!todayShip && draftApplied) return;
    if (todayShip) setDraftApplied(false);
    setBody(todayShip?.body ?? "");
    setCategory(todayShip?.category ?? "");
    setLink(todayShip?.link ?? "");
    setShowLink(Boolean(todayShip?.link));
  }, [ships, today, draftApplied]);

  useEffect(() => {
    const quickLog = () => {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.querySelector("#daily-log")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      inputRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener("proof:quick-log", quickLog);
    if (window.location.hash === "#daily-log") quickLog();
    return () => window.removeEventListener("proof:quick-log", quickLog);
  }, []);

  useEffect(() => {
    const showShip = (event: Event) => {
      if (!(event instanceof CustomEvent) || typeof event.detail !== "string") return;
      setShowMoreShips(true);
      setSelectedShipId(event.detail);
    };
    window.addEventListener("proof:show-ship", showShip);
    if (window.location.hash.startsWith("#ship-")) {
      setShowMoreShips(true);
      setSelectedShipId(window.location.hash.slice(6));
    }
    return () => window.removeEventListener("proof:show-ship", showShip);
  }, []);

  useEffect(() => {
    if (!selectedShipId || !showMoreShips) return;
    const element = document.getElementById(`ship-${selectedShipId}`);
    if (element) {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      element.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      element.focus({ preventScroll: true });
    }
    setSelectedShipId(null);
  }, [selectedShipId, showMoreShips]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const sortedShips = useMemo(
    () => [...ships].sort((a, b) => b.shipped_on.localeCompare(a.shipped_on) || b.created_at.localeCompare(a.created_at)),
    [ships],
  );
  const recap = useMemo(() => buildWeeklyRecap(ships, restDays, { endDate: lastCompletedWeekEnd(today), timeZone: activeTimeZone, goal }), [ships, restDays, today, activeTimeZone, goal]);
  const recapComparison = describeRecapComparison(recap);
  const builderProgress = useMemo(() => getBuilderProgress(ships), [ships]);
  const existingTodayShip = ships.find((ship) => ship.shipped_on === today);
  const isRestDay = restDays.includes(today);

  function applyDraft() {
    if (!draftShip) return;
    setBody(draftShip.body);
    setCategory(draftShip.category);
    setLink("");
    setShowLink(false);
    setDraftApplied(true);
    inputRef.current?.focus();
  }

  function discardDraft() {
    try {
      window.localStorage.removeItem(DRAFT_SHIP_KEY);
      setDraftShip(null);
      setDraftApplied(false);
    } catch (storageError) {
      console.error("Could not remove the test ship.", storageError);
      setError("Your test ship could not be removed from browser storage.");
    }
  }

  async function toggleRestDay() {
    if (restSubmitting) return;
    setError("");
    const before = restDays;
    const next = isRestDay ? restDays.filter((day) => day !== today) : [...restDays, today].sort();
    setRestDays(next);
    setRestSubmitting(true);
    try {
      const response = await fetch("/api/rest-days", { method: isRestDay ? "DELETE" : "POST" });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        throw new Error(result.error || "Your rest day could not be updated.");
      }
      setToast(isRestDay ? "Rest day removed." : "Rest day marked. Rest is part of the work.");
    } catch (restError) {
      setRestDays(before);
      setError(restError instanceof Error ? restError.message : "Your rest day could not be updated.");
    } finally {
      setRestSubmitting(false);
    }
  }

  async function submitShip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const cleanBody = body.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
    if (isRestDay) {
      setError("Today is marked as a rest day. Remove the rest day before logging a ship.");
      return;
    }
    if (!cleanBody) {
      setError("Add one sentence about what you shipped.");
      inputRef.current?.focus();
      return;
    }
    if (cleanBody.length > MAX_SHIP_LENGTH) {
      setError(`Keep your ship under ${MAX_SHIP_LENGTH} characters.`);
      return;
    }

    let normalizedLink: string | null = null;
    if (link.trim()) {
      try {
        const parsedLink = new URL(/^https?:\/\//i.test(link.trim()) ? link.trim() : `https://${link.trim()}`);
        if (!["http:", "https:"].includes(parsedLink.protocol)) throw new Error("Unsupported link protocol.");
        normalizedLink = parsedLink.toString();
      } catch {
        setError("Enter a valid web link, like example.com/project.");
        return;
      }
    }

    setError("");
    setSubmitting(true);
    const now = new Date();
    const optimistic: Ship = {
      id: existingTodayShip?.id ?? `local-${crypto.randomUUID()}`,
      user_id: profile.id,
      body: cleanBody,
      category: category || "Code",
      link: normalizedLink,
      shipped_on: today,
      created_at: now.toISOString(),
    };
    const before = ships;
    const previousForm = { body, category, link, showLink };
    const next = [optimistic, ...ships.filter((ship) => ship.shipped_on !== today)];
    setShips(next);
    setBody(cleanBody);
    setLink(normalizedLink ?? "");
    setCategory(optimistic.category);
    setShowLink(Boolean(normalizedLink));
    setToast(existingTodayShip ? "Today’s ship updated." : "Ship logged.");
    setConfirmation(existingTodayShip ? null : ["Your ship has been added to your tree."]);

    try {
      const response = await fetch("/api/ships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: cleanBody, category: category || null, link: normalizedLink }),
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        throw new Error(result.error || "Your ship could not be saved.");
      }
      const result = await response.json() as { ship: Ship };
      setShips((current) => [result.ship, ...current.filter((ship) => ship.shipped_on !== today)]);
      if (draftApplied && draftShip) {
        try {
          const saved = window.localStorage.getItem(DRAFT_SHIP_KEY);
          const currentDraft = saved ? parseDraftShip(JSON.parse(saved) as unknown) : null;
          if (currentDraft && currentDraft.body === draftShip.body && currentDraft.category === draftShip.category) {
            window.localStorage.removeItem(DRAFT_SHIP_KEY);
          }
          setDraftShip(null);
          setDraftApplied(false);
        } catch (storageError) {
          console.error("Could not remove the saved test ship.", storageError);
          setError("Your ship was saved, but the test draft could not be removed from this browser.");
        }
      }
    } catch (submitError) {
      setShips(before);
      setConfirmation(null);
      setBody(previousForm.body);
      setCategory(previousForm.category);
      setLink(previousForm.link);
      setShowLink(previousForm.showLink);
      setError(submitError instanceof Error ? submitError.message : "Your ship could not be saved.");
      setToast("");
    } finally {
      setSubmitting(false);
    }
  }

  const overview = dashboardStats(sortedShips, today);
  const insight = overview.weekShips
    ? `You shipped ${overview.weekShips} ${overview.weekShips === 1 ? "thing" : "things"} in the last 7 days${overview.topCategory ? `, mostly ${overview.topCategory}` : ""}.`
    : "A quiet week is still part of the work.";
  const greetingName = profile.full_name?.trim() || profile.username;
  const recentShips = sortedShips.slice(0, showMoreShips ? 8 : 4);

  return (
    <ProofDashboardHome
      body={body}
      category={category}
      confirmation={confirmation}
      draftShip={draftShip}
      draftApplied={draftApplied}
      existingTodayShip={existingTodayShip}
      greeting={`Good to see you, ${greetingName}`}
      insight={insight}
      isRestDay={isRestDay}
      link={link}
      onBodyChange={setBody}
      onApplyDraft={applyDraft}
      onDiscardDraft={discardDraft}
      onCategoryChange={setCategory}
      onLinkChange={setLink}
      onRestDay={() => void toggleRestDay()}
      onShowLink={() => { if (showLink) setLink(""); setShowLink((value) => !value); }}
      onDismissConfirmation={() => setConfirmation(null)}
      onToggleMoreShips={() => setShowMoreShips((value) => !value)}
      projects={initialProjects}
      projectsError={projectsError}
      recentShips={recentShips}
      showMoreShips={showMoreShips}
      username={profile.username}
      restSubmitting={restSubmitting}
      ships={sortedShips}
      showLink={showLink}
      submitting={submitting}
      submitShip={submitShip}
      today={today}
      error={error}
      toast={toast}
      overview={overview}
      inputRef={inputRef}
    >
      <section className="proof-dashboard-extras" aria-label="Your account and insights">
        <details className="proof-spotlight-card proof-extras-card" data-proof-card>
          <summary>See your weekly recap</summary>
          <div className="mt-3 space-y-2 text-sm text-muted">
            <p>{recapHighlight(recap) ?? "A quiet week is still part of the journey."}</p>
            {recap.total > 0 && <p>{recap.total} {recap.total === 1 ? "ship" : "ships"} · {formatRecapRange(recap)} · {recap.activeDays} active {recap.activeDays === 1 ? "day" : "days"}</p>}
            {recap.byCategory.length > 0 && <p>{recap.byCategory.map((entry) => `${entry.category} ${entry.count}`).join(" · ")}</p>}
            {recap.total > 0 && recapComparison && <p>{recapComparison}</p>}
            {goalError ? <p role="alert">{goalError}</p> : recap.goalLine ? <p>{recap.goalLine}</p> : <Link className="text-indigo-200 hover:text-white" href="/settings">Add a goal in Settings</Link>}
            {recapAnswers.find((answer) => answer.week_start === shiftDate(recap.startDate, -7))?.answer && <p>Last week you planned: {recapAnswers.find((answer) => answer.week_start === shiftDate(recap.startDate, -7))?.answer}</p>}
          </div>
        </details>
        <RecapAnswer key={recap.startDate} weekStart={recap.startDate} initialAnswer={recapAnswers.find((answer) => answer.week_start === recap.startDate)?.answer ?? ""} loadError={recapAnswersError} />
        {billingNotice && <p className="proof-extras-card proof-spotlight-card" role="status">{billingNotice}</p>}
        {isPro ? <details className="proof-spotlight-card proof-extras-card" data-proof-card><summary>Your progress &amp; insights</summary><div className="mt-4 grid gap-3 md:grid-cols-2"><BuilderProgressCard progress={builderProgress} /><CanopyReportCard ships={ships} progress={builderProgress} today={today} /></div><div className="mt-3 flex flex-wrap gap-4 text-sm"><Link href="/analytics">View analytics ↗</Link>{hasBilling && <Link href="/settings#plan">Manage billing ↗</Link>}</div></details>
          : <div className="proof-spotlight-card proof-extras-card" data-proof-card><h2 className="text-sm font-medium">Proof Pro</h2><p className="mt-2 text-sm text-muted">Feature your projects, create a printable portfolio, and see patterns in your progress.</p><Link className="mt-3 inline-flex text-sm text-indigo-200 hover:text-white" href={hasBilling ? "/settings#plan" : "/pricing"}>{hasBilling ? "Manage billing" : "Pro coming soon"} <ArrowUpRight size={14} /></Link></div>}
      </section>
    </ProofDashboardHome>
  );


}

function relativeTime(ship: Ship, today: string) {
  if (ship.shipped_on === today) return "Today";
  const date = new Date(`${ship.shipped_on}T12:00:00.000Z`);
  const now = new Date(`${today}T12:00:00.000Z`);
  const days = Math.max(0, Math.round((now.getTime() - date.getTime()) / 86400000));
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return dateLabel(ship.shipped_on);
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 650, 1);
      setDisplay(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <strong aria-label={String(value)}>{display}</strong>;
}

function ProofDashboardHome({
  greeting,
  insight,
  ships,
  overview,
  recentShips,
  projects,
  projectsError,
  today,
  body,
  category,
  link,
  showLink,
  submitting,
  isRestDay,
  confirmation,
  draftShip,
  draftApplied,
  error,
  toast,
  existingTodayShip,
  inputRef,
  submitShip,
  onBodyChange,
  onApplyDraft,
  onDiscardDraft,
  onCategoryChange,
  onLinkChange,
  onShowLink,
  onDismissConfirmation,
  onToggleMoreShips,
  showMoreShips,
  username,
  onRestDay,
  restSubmitting,
  children,
}: {
  greeting: string;
  insight: string;
  ships: Ship[];
  overview: ReturnType<typeof dashboardStats>;
  recentShips: Ship[];
  projects: Project[];
  projectsError: string | null;
  today: string;
  body: string;
  category: ShipCategory | "";
  link: string;
  showLink: boolean;
  submitting: boolean;
  isRestDay: boolean;
  confirmation: string[] | null;
  draftShip: DraftShip | null;
  draftApplied: boolean;
  error: string;
  toast: string;
  existingTodayShip: Ship | undefined;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  submitShip: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onBodyChange: (value: string) => void;
  onApplyDraft: () => void;
  onDiscardDraft: () => void;
  onCategoryChange: (value: ShipCategory | "") => void;
  onLinkChange: (value: string) => void;
  onShowLink: () => void;
  onDismissConfirmation: () => void;
  onToggleMoreShips: () => void;
  showMoreShips: boolean;
  username: string;
  onRestDay: () => void;
  restSubmitting: boolean;
  children: ReactNode;
}) {
  const ringProgress = Math.min(overview.monthDays / overview.daysElapsed, 1);

  return (
    <main className="proof-page-enter proof-dashboard mx-auto max-w-[1160px] px-5 pb-24 pt-10 sm:px-8 sm:pt-12">
      <header className="proof-dashboard-heading">
        <div>
          <h1>{greeting}</h1>
          <p>{insight}</p>
        </div>
      </header>

      <section className="proof-stat-grid" aria-label="Your weekly overview">
        <article className="proof-stat-card proof-spotlight-card" data-proof-card>
          <div className="proof-stat-head"><span>Ships in the last 7 days</span></div>
          <div className="proof-stat-content"><AnimatedNumber value={overview.weekShips} /><svg aria-hidden="true" className="proof-sparkline" viewBox="0 0 120 44"><path pathLength="1" d={sparklinePath(overview.shipsByDay)} /></svg></div>
        </article>
        <article className="proof-stat-card proof-spotlight-card" data-proof-card>
          <div className="proof-stat-head"><span>Active days</span><span className="proof-stat-delta">This month</span></div>
          <div className="proof-stat-content"><AnimatedNumber value={overview.monthDays} /><svg aria-label={`${overview.monthDays} active days out of ${overview.daysElapsed} days this month`} className="proof-progress-ring" viewBox="0 0 56 56"><circle cx="28" cy="28" r="23" className="proof-ring-track" /><circle cx="28" cy="28" r="23" pathLength="1" className="proof-ring-value" style={{ "--ring-progress": ringProgress } as CSSProperties} /></svg></div>
        </article>
        <article className="proof-stat-card proof-spotlight-card" data-proof-card>
          <div className="proof-stat-head"><span>Categories explored</span><span className="proof-stat-delta">Last 7 days</span></div>
          <div className="proof-stat-content"><AnimatedNumber value={overview.categoryCount} /><svg aria-hidden="true" className="proof-sparkline" viewBox="0 0 120 44"><path pathLength="1" d={sparklinePath(overview.categoriesByDay)} /></svg></div>
        </article>
      </section>

      <section className="proof-main-grid">
        <article className="proof-tree-window proof-spotlight-card" data-proof-card>
          <div className="proof-tree-window-bar"><span aria-hidden="true" className="proof-window-dots"><i /><i /><i /></span><span>Your Proof tree · {ships.length} {ships.length === 1 ? "ship" : "ships"}</span></div>
          <ProofTree animateCounter animateLeaves ships={ships} />
        </article>
        <aside className="proof-recent-card proof-spotlight-card" data-proof-card aria-labelledby="proof-recent-title">
          <div className="proof-panel-heading"><h2 id="proof-recent-title">Recent ships</h2><span>{ships.length}</span></div>
          {recentShips.length ? <div className="proof-recent-list" id="recent-ships-list">
            {recentShips.map((ship) => (
              <article className="proof-recent-row" id={`ship-${ship.id}`} key={ship.id} tabIndex={-1}>
                <span className="proof-category-dot" style={{ background: CATEGORY_COLORS[ship.category] }} />
                <span className="proof-recent-body">{ship.body}{ship.link && <a className="proof-recent-link" href={ship.link} target="_blank" rel="noopener noreferrer ugc" aria-label={`View work: ${ship.body}`}>View work ↗</a>}</span>
                <span className="proof-recent-meta">{ship.category}<i>{relativeTime(ship, today)}</i></span>
              </article>
            ))}
          </div> : <TimelineEmptyState onLog={() => inputRef.current?.focus()} />}
          {ships.length > 4 && <button className="proof-recent-more" type="button" aria-controls="recent-ships-list" aria-expanded={showMoreShips} onClick={onToggleMoreShips}>{showMoreShips ? "Show fewer" : `Show ${Math.min(ships.length, 8) - 4} more`}</button>}
          {ships.length > 8 && <Link className="proof-recent-more" href={`/${username}`}>View full public archive ↗</Link>}
        </aside>
      </section>

      <section id="daily-log" className="proof-log-panel proof-spotlight-card" data-proof-card aria-labelledby="proof-log-title">
        <div className="proof-log-heading"><div><p>A moment for your work</p><h2 id="proof-log-title">{existingTodayShip ? "Keep today’s progress current." : "What moved forward today?"}</h2></div><button type="button" onClick={onRestDay} disabled={restSubmitting}>{restSubmitting ? "Saving…" : isRestDay ? "Remove rest day" : "Mark rest day"}</button></div>
        {confirmation && <div className="proof-inline-status" role="status"><button type="button" aria-label="Dismiss confirmation" onClick={onDismissConfirmation}><X size={14} /></button>{confirmation.map((line) => <p key={line}>{line}</p>)}</div>}
        {draftShip && <div className="proof-draft-notice" role="status">
          <p>{draftApplied ? "Your test ship is ready to review. It isn’t saved until you log it." : "You have a test ship from the landing page. Using it replaces this form, not your saved ship."}</p>
          {!draftApplied && <button type="button" onClick={onApplyDraft}>Use test ship</button>}
          <button type="button" onClick={onDiscardDraft}>Clear test draft</button>
        </div>}
        <form onSubmit={submitShip}>
          {isRestDay && <p className="proof-inline-status" role="status">Today is marked as a rest day. Remove it before logging a ship.</p>}
          <label className="sr-only" htmlFor="ship-body">What moved forward today?</label>
          <textarea id="ship-body" ref={inputRef} maxLength={MAX_SHIP_LENGTH} value={body} onChange={(event) => onBodyChange(event.target.value)} onKeyDown={(event) => { if ((event.metaKey || event.ctrlKey) && event.key === "Enter") { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} placeholder="Tell the story of one small thing you moved forward…" />
          <div className="proof-log-controls">
            <div className="proof-category-list">
              {CATEGORIES.map((option) => (
                <button key={option} type="button" aria-pressed={category === option} onClick={() => onCategoryChange(category === option ? "" : option)}><span style={{ background: CATEGORY_COLORS[option] }} />{option}</button>
              ))}
            </div>
            <div className="proof-log-submit">
              <button type="button" onClick={onShowLink}>{showLink ? "Remove link" : "Attach a link"}</button>
              <span>{body.length}/{MAX_SHIP_LENGTH}</span>
              <Button disabled={submitting || isRestDay || !body.trim()} className="proof-primary-button">{submitting ? "Saving…" : existingTodayShip ? "Update ship" : "Log a ship"}<ArrowRight size={14}/></Button>
            </div>
          </div>
          {showLink && <><label className="sr-only" htmlFor="ship-link">Work reference</label><input id="ship-link" className="proof-link-input" type="text" inputMode="url" value={link} onChange={(event) => onLinkChange(event.target.value)} placeholder="Link to what you shipped" /></>}
          {error && <p className="proof-inline-error" role="alert">{error}</p>}
        </form>
      </section>

      <section className="proof-projects-section" aria-labelledby="proof-projects-title">
        <div className="proof-projects-heading"><h2 id="proof-projects-title">Projects</h2><Link href="/projects">View all <ArrowRight size={14}/></Link></div>
        {projectsError && <p className="proof-inline-error" role="alert">{projectsError}</p>}
        <div className="proof-project-grid">
          {projects.slice(0, 3).map((project) => (
            <Link href={`/projects/${project.id}`} className="proof-project-card proof-spotlight-card" data-proof-card key={project.id}>
              <div className="proof-project-preview"><ProofTree ships={[]} decorative /></div>
              <div className="proof-project-meta"><h3>{project.title}</h3><p>{project.summary || "Open project"}</p></div>
            </Link>
          ))}
          <Link href="/projects/new" className="proof-project-card proof-project-dashed proof-spotlight-card" data-proof-card><Plus size={18}/><span>New project</span></Link>
        </div>
      </section>

      {children}
      {toast && <div className="proof-toast" role="status"><Check size={15}/>{toast}</div>}
    </main>
  );
}

function RecapAnswer({ weekStart, initialAnswer, loadError }: { weekStart: string; initialAnswer: string; loadError: string | null }) {
  const [answer, setAnswer] = useState(initialAnswer);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/recap/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weekStart, answer }),
      });
      const result = await response.json() as { answer?: string; error?: string };
      if (!response.ok) throw new Error(result.error || "Your answer could not be saved.");
      setAnswer(result.answer ?? "");
      setMessage("Saved privately for your next recap.");
    } catch (saveError) {
      setMessage(saveError instanceof Error ? saveError.message : "Your answer could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return <form id="weekly-recap-answer" className="proof-spotlight-card proof-extras-card scroll-mt-24" onSubmit={save}>
    <label className="text-sm font-medium" htmlFor="recap-answer">What are you shipping next?</label>
    <p className="mt-1 text-xs text-muted">Optional and private. We’ll show this in your next weekly recap.</p>
    <div className="mt-3 flex gap-2">
      <input className="min-h-11 min-w-0 flex-1 rounded-control border border-white/[0.08] bg-background px-3 text-sm" id="recap-answer" maxLength={280} onChange={(event) => setAnswer(event.target.value)} value={answer} />
      <button className="rounded-control border border-white/10 px-4 text-xs disabled:opacity-50" disabled={busy || Boolean(loadError)} type="submit">{busy ? "Saving…" : "Save"}</button>
    </div>
    {(loadError || message) && <p className="mt-2 text-xs text-muted" role="status">{loadError || message}</p>}
  </form>;
}

function BuilderProgressCard({ progress }: { progress: ReturnType<typeof getBuilderProgress> }) {
  return (
    <section className="rounded-card border border-white/[0.08] bg-surface p-5" aria-labelledby="progress-title">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted">Pro progression</p>
          <h2 className="mt-1 text-sm font-medium" id="progress-title">Builder level {progress.level}</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/15 bg-amber-300/[0.07] px-2.5 py-1 text-[10px] font-medium text-amber-200">
          <Zap size={12} /> {progress.xp} XP
        </span>
      </div>
      <div className="mt-4">
        <div className="mb-2 flex justify-between text-[10px] text-muted">
          <span>Progress to level {progress.level + 1}</span>
          <span>{progress.levelProgress}/250 XP</span>
        </div>
        <div
          aria-label={`${progress.levelProgress} of 250 XP to level ${progress.level + 1}`}
          aria-valuemax={250}
          aria-valuemin={0}
          aria-valuenow={progress.levelProgress}
          className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]"
          role="progressbar"
        >
          <div className="h-full rounded-full bg-amber-300 transition-[width]" style={{ width: `${(progress.levelProgress / 250) * 100}%` }} />
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {progress.milestones.filter((milestone) => !/streak/i.test(milestone.title)).map((milestone) => {
          const complete = milestone.progress >= milestone.goal;
          return (
            <div className={`rounded-control border p-3 ${complete ? "border-amber-200/15 bg-amber-200/[0.05]" : "border-white/[0.07] bg-background"}`} key={milestone.title}>
              <div className="flex items-center gap-1.5">
                <Award className={complete ? "text-amber-200" : "text-muted"} size={13} />
                <p className={`truncate text-[10px] font-medium ${complete ? "text-foreground" : "text-muted"}`}>{milestone.title}</p>
              </div>
              <p className="mt-1.5 text-[10px] text-muted">{complete ? "Unlocked" : `${Math.min(milestone.progress, milestone.goal)}/${milestone.goal}`}</p>
              <p className="mt-1 text-[10px] leading-4 text-muted">{milestone.description}</p>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[10px] leading-4 text-muted">XP celebrates showing up and exploring different kinds of work. Rest days never take points away.</p>
    </section>
  );
}

function CanopyReportCard({ ships, progress, today }: { ships: Ship[]; progress: ReturnType<typeof getBuilderProgress>; today: string }) {
  const [year, month] = today.slice(0, 7).split("-").map(Number);
  const previousMonthDate = new Date(Date.UTC(year, month - 2, 1));
  const currentMonthKey = today.slice(0, 7);
  const previousMonthKey = previousMonthDate.toISOString().slice(0, 7);
  const currentMonthShips = ships.filter((ship) => ship.shipped_on.startsWith(currentMonthKey)).length;
  const previousMonthShips = ships.filter((ship) => ship.shipped_on.startsWith(previousMonthKey)).length;
  const categoryCounts = new Map(CATEGORIES.map((category) => [category, ships.filter((ship) => ship.category === category).length]));
  const strongestCategory = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const nextMilestone = progress.milestones
    .filter((milestone) => milestone.progress < milestone.goal && !/streak/i.test(milestone.title))
    .sort((a, b) => (a.goal - a.progress) - (b.goal - b.progress))[0];
  const difference = currentMonthShips - previousMonthShips;

  return (
    <section className="rounded-card border border-emerald-200/[0.1] bg-gradient-to-br from-[#141a17] via-surface to-[#111513] p-5" aria-labelledby="canopy-report-title">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-200/70">Proof Pro · tree insights</p>
          <h2 className="mt-1 text-sm font-medium" id="canopy-report-title">Your canopy report</h2>
        </div>
        <Sparkles className="text-emerald-200/70" size={15} />
      </div>
      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] text-muted">This month</span>
          <span className="text-xs font-medium tabular-nums">{currentMonthShips} ships <span className={difference > 0 ? "text-emerald-200" : "text-muted"}>({difference > 0 ? "+" : ""}{difference} vs last)</span></span>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
          <span className="text-[11px] text-muted">Strongest lane</span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium">
            {strongestCategory && <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[strongestCategory[0]] }} />}
            {strongestCategory && strongestCategory[1] > 0 ? strongestCategory[0] : "Not yet established"}
          </span>
        </div>
        <div className="border-t border-white/[0.06] pt-3">
          <p className="text-[11px] text-muted">Next milestone</p>
          <p className="mt-1 text-xs font-medium">{nextMilestone ? `${nextMilestone.title} · ${Math.min(nextMilestone.progress, nextMilestone.goal)}/${nextMilestone.goal}` : "All current milestones unlocked"}</p>
        </div>
      </div>
      <p className="mt-4 border-t border-white/[0.06] pt-3 text-[10px] leading-4 text-muted">A monthly check-in on how your work is taking shape.</p>
    </section>
  );
}

function TimelineEmptyState({ onLog }: { onLog: () => void }) {
  return (
    <div className="relative overflow-hidden rounded-card border border-dashed border-white/[0.1] p-4">
      <div aria-hidden="true" className="space-y-4 opacity-30 blur-[1px]">
        {["Pushed a first version out into the world.", "Fixed the little thing that kept nagging me."].map((text) => (
          <div className="flex gap-3" key={text}><span className="size-8 rounded-full bg-elevated" /><div className="flex-1 pt-1"><div className="h-3 w-3/4 rounded bg-elevated" /><p className="mt-2 text-xs">{text}</p></div></div>
        ))}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-background/75">
        <button className="inline-flex min-h-11 items-center gap-1.5 rounded-control bg-accent px-4 text-xs font-medium text-white" onClick={onLog} type="button"><Plus size={14} /> Log your first ship</button>
      </div>
    </div>
  );
}
