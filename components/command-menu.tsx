"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, BarChart3, Command, Flame, FolderOpen, House, Plus, Search, Settings2, Sparkles, Users, type LucideIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

const actions = [
  { label: "Go to dashboard", detail: "Your daily shipping log", href: "/", icon: House },
  { label: "Open projects", detail: "Your work and collaborations", href: "/projects", icon: FolderOpen },
  { label: "Explore community", detail: "Groups and connections", href: "/community", icon: Users },
  { label: "View analytics", detail: "Insights into your progress", href: "/analytics", icon: BarChart3 },
  { label: "What is Proof?", detail: "A calmer way to build in public", href: "/welcome", icon: Sparkles },
  { label: "Log a ship", detail: "Write down what you shipped", action: "log", icon: Plus },
  { label: "New project", detail: "Create a project for the bigger picture", href: "/projects/new", icon: FolderOpen },
  { label: "View public profile", detail: "See your work in public", href: "/profile", icon: Flame },
  { label: "Plans and Pro", detail: "Manage your plan in settings", href: "/settings#plan", icon: Sparkles },
  { label: "Open settings", detail: "Profile and preferences", href: "/settings", icon: Settings2 },
  { label: "Keyboard shortcuts", detail: "See available keyboard commands", action: "help", icon: Command },
];

type MenuItem = { label: string; detail: string; icon: LucideIcon; href?: string; action?: string; shipId?: string; section: "Actions" | "Projects" | "Recent ships" };
type MenuData = { projects: { id: string; title: string }[]; ships: { id: string; body: string; category: string; shipped_on: string }[] };

function fuzzyMatches(text: string, query: string) {
  const search = query.trim().toLowerCase();
  if (!search) return true;
  let index = 0;
  for (const char of text.toLowerCase()) {
    if (char === search[index]) index++;
    if (index === search.length) return true;
  }
  return false;
}

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const [menuData, setMenuData] = useState<MenuData>({ projects: [], ships: [] });
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [visualViewport, setVisualViewport] = useState<{ top: number; height: number } | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const filteredActions = useMemo(() => {
    const items: MenuItem[] = [
      ...actions.map((action) => ({ ...action, section: "Actions" as const })),
      ...menuData.projects.map((project) => ({ label: project.title, detail: "Open project", href: `/projects/${project.id}`, icon: FolderOpen, section: "Projects" as const })),
      ...menuData.ships.map((ship) => ({ label: ship.body, detail: `${ship.category} · ${ship.shipped_on}`, shipId: ship.id, icon: Sparkles, section: "Recent ships" as const })),
    ];
    return items.filter((item) => fuzzyMatches(`${item.label} ${item.detail}`, query));
  }, [menuData, query]);

  useEffect(() => {
    if (!open || !window.visualViewport) return;
    const viewport = window.visualViewport;
    function updateViewport() {
      setVisualViewport({ top: viewport.offsetTop, height: viewport.height });
    }
    updateViewport();
    viewport.addEventListener("resize", updateViewport);
    viewport.addEventListener("scroll", updateViewport);
    return () => {
      viewport.removeEventListener("resize", updateViewport);
      viewport.removeEventListener("scroll", updateViewport);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const controller = new AbortController();
    setLoading(true);
    setLoadError("");
    void fetch("/api/command-menu", { signal: controller.signal }).then(async (response) => {
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        throw new Error(result.error || "Could not load your workspace.");
      }
      return response.json() as Promise<MenuData>;
    }).then(setMenuData).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      console.error("Could not load command menu.", error);
      setLoadError(error instanceof Error ? error.message : "Could not load your workspace.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => {
      controller.abort();
      previousFocus.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!showHelp) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => previous?.focus();
  }, [showHelp]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (open) resultsRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" });
  }, [open, selectedIndex]);

  useEffect(() => {
    const openMenu = () => setOpen(true);
    let gPressed = false;
    let gTimer: number | undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName));
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (!open && !showHelp && !typing && event.key.toLowerCase() === "l" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        if (pathname === "/") window.dispatchEvent(new Event("proof:quick-log"));
        else router.push("/#daily-log");
      }
      if (!open && !showHelp && !typing && event.key.toLowerCase() === "g" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        gPressed = true;
        window.clearTimeout(gTimer);
        gTimer = window.setTimeout(() => { gPressed = false; }, 900);
      } else if (!open && !showHelp && !typing && gPressed) {
        if (event.key.toLowerCase() === "h") router.push("/");
        if (event.key.toLowerCase() === "p") router.push("/projects");
        gPressed = false;
      }
      if (!open && !showHelp && !typing && event.key === "?") setShowHelp(true);
      if (event.key === "Escape") {
        setOpen(false);
        setShowHelp(false);
      }
    };
    const trigger = document.querySelector("[data-command-trigger]");
    trigger?.addEventListener("click", openMenu);
    window.addEventListener("proof:open-command", openMenu);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      trigger?.removeEventListener("click", openMenu);
      window.removeEventListener("proof:open-command", openMenu);
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(gTimer);
    };
  }, [open, showHelp, pathname, router]);

  function choose(action: MenuItem) {
    setOpen(false);
    setQuery("");
    if (action.href) router.push(action.href);
    if (action.action === "log") {
      if (pathname === "/") window.dispatchEvent(new Event("proof:quick-log"));
      else router.push("/#daily-log");
    }
    if (action.action === "help") setShowHelp(true);
    if (action.shipId) {
      if (pathname === "/") window.dispatchEvent(new CustomEvent("proof:show-ship", { detail: action.shipId }));
      else router.push(`/#ship-${action.shipId}`);
    }
  }

  return (
    <>
    <button className="proof-shortcuts-help" type="button" aria-label="Show keyboard shortcuts" onClick={() => setShowHelp(true)}>?</button>
    <AnimatePresence>
      {open && (
        <motion.div
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          exit={{ opacity: 0 }}
          initial={reducedMotion ? false : { opacity: 0 }}
          style={visualViewport ? { top: visualViewport.top, height: visualViewport.height, bottom: "auto" } : undefined}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="flex max-h-full w-full max-w-[520px] flex-col overflow-hidden rounded-card border border-white/[0.1] bg-[#111113] shadow-2xl shadow-black/50"
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.99 }}
            role="dialog"
            aria-label="Command menu"
            aria-modal="true"
            ref={dialogRef}
            onKeyDown={(event) => {
              if (event.key !== "Tab") return;
              const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("input, button:not([disabled])");
              if (!focusable?.length) return;
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
              else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
            }}
            transition={{ duration: reducedMotion ? 0 : 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex h-14 shrink-0 items-center gap-3 border-b border-white/[0.08] px-4">
              <Search className="shrink-0 text-muted" size={17} />
              <input
                autoFocus
                className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted focus:ring-0"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setSelectedIndex((index) => Math.min(index + 1, Math.max(filteredActions.length - 1, 0)));
                  }
                  if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setSelectedIndex((index) => Math.max(index - 1, 0));
                  }
                  if (event.key === "Enter" && filteredActions[selectedIndex]) {
                    event.preventDefault();
                    choose(filteredActions[selectedIndex]);
                  }
                }}
                placeholder="What would you like to do?"
                value={query}
              />
              <kbd className="rounded border border-white/[0.1] px-1.5 py-0.5 font-mono text-[10px] text-muted">ESC</kbd>
            </div>
            <div className="min-h-0 overflow-y-auto p-2" ref={resultsRef}>
              {loading && <p className="px-3 py-2 text-xs text-muted" role="status">Loading your workspace…</p>}
              {loadError && <p className="px-3 py-2 text-xs text-red-300" role="alert">{loadError}</p>}
              {filteredActions.length ? filteredActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <div key={`${action.section}-${action.href || action.action}-${action.label}`}>
                  {(index === 0 || filteredActions[index - 1].section !== action.section) && <p className="px-2 pb-2 pt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{action.section}</p>}
                  <button
                    aria-current={selectedIndex === index ? "true" : undefined}
                    className={`flex min-h-[52px] w-full items-center gap-3 rounded-control px-3 text-left transition-colors hover:bg-white/[0.055] focus-visible:bg-white/[0.055] ${selectedIndex === index ? "bg-white/[0.055]" : ""}`}
                    onClick={() => choose(action)}
                    type="button"
                  >
                    <span className="grid size-8 place-items-center rounded-[8px] border border-white/[0.08] bg-elevated text-muted"><Icon size={15} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium text-foreground">{action.label}</span>
                      <span className="block text-xs text-muted">{action.detail}</span>
                    </span>
                    {action.href && <ArrowUpRight className="text-muted" size={14} />}
                    {action.shipId && <ArrowUpRight className="text-muted" size={14} />}
                    {action.action && <Command className="text-muted" size={14} />}
                  </button>
                  </div>
                );
              }) : <p className="px-3 py-5 text-center text-sm text-muted">No matching actions.</p>}
            </div>
            <div className="flex shrink-0 justify-between border-t border-white/[0.08] px-4 py-2.5 text-[10px] text-muted">
              <span>Proof command menu</span><span>↑↓ to navigate · Enter to select</span>
            </div>
          </motion.div>
        </motion.div>
      )}
      {showHelp && (
        <motion.div
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-black/65 px-4 py-4 pt-[min(20vh,6rem)] backdrop-blur-sm"
          exit={{ opacity: 0 }}
          initial={reducedMotion ? false : { opacity: 0 }}
          onMouseDown={(event) => { if (event.target === event.currentTarget) setShowHelp(false); }}
        >
          <section aria-labelledby="keyboard-help-title" aria-modal="true" className="w-full max-w-[440px] rounded-card border border-white/[0.1] bg-[#111113] p-5 shadow-2xl shadow-black/50" role="dialog" onKeyDown={(event) => { if (event.key === "Tab") event.preventDefault(); }}>
            <h2 className="text-sm font-medium" id="keyboard-help-title">Keyboard shortcuts</h2>
            <ul className="mt-4 space-y-3 text-xs text-muted">
              <li className="flex justify-between gap-4"><span>Open or close quick actions</span><kbd>Ctrl/⌘K</kbd></li>
              <li className="flex justify-between gap-4"><span>Log a ship</span><kbd>L</kbd></li>
              <li className="flex justify-between gap-4"><span>Go to Home</span><kbd>G then H</kbd></li>
              <li className="flex justify-between gap-4"><span>Go to Projects</span><kbd>G then P</kbd></li>
              <li className="flex justify-between gap-4"><span>Save today’s ship</span><kbd>Ctrl/⌘Enter</kbd></li>
              <li className="flex justify-between gap-4"><span>Navigate command results</span><kbd>↑ / ↓, then Enter</kbd></li>
              <li className="flex justify-between gap-4"><span>Close menus</span><kbd>Escape</kbd></li>
            </ul>
            <button autoFocus className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-control border border-white/[0.1] text-xs hover:bg-white/[0.04]" onClick={() => setShowHelp(false)} type="button">Close</button>
          </section>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
