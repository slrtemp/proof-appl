"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { memo, useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import { useLandingReducedMotion } from "@/components/landing-motion";
import { ProofTree } from "@/components/proof-tree";
import { DRAFT_SHIP_KEY, MAX_SHIP_LENGTH, parseDraftShip, type DraftShip } from "@/lib/draft-ship";
import { CATEGORIES, type Ship, type ShipCategory } from "@/lib/types";

const SandboxTree = memo(ProofTree);

export function LandingSandbox({ exampleShips, signedIn }: { exampleShips: Ship[]; signedIn: boolean }) {
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<ShipCategory>("Code");
  const [draft, setDraft] = useState<DraftShip | null>(null);
  const [sequence, setSequence] = useState(0);
  const [error, setError] = useState("");
  const [stored, setStored] = useState(false);
  const reducedMotion = useLandingReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function focusShip(event: KeyboardEvent) {
      if (event.key !== "/" || event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.closest("dialog, [role='dialog'], [aria-modal='true']"))) return;
      const input = inputRef.current;
      if (!input) return;
      event.preventDefault();
      input.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      input.focus({ preventScroll: true });
    }

    window.addEventListener("keydown", focusShip);
    return () => window.removeEventListener("keydown", focusShip);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_SHIP_KEY);
      if (saved) {
        setDraft(parseDraftShip(JSON.parse(saved) as unknown));
        setStored(true);
      }
    } catch (storageError) {
      console.error("Could not read the test ship.", storageError);
      setError("Your saved test ship could not be read in this browser.");
    }
  }, []);

  const draftShip = useMemo<Ship | null>(() => {
    if (!draft) return null;
    const now = new Date().toISOString();
    return { id: `sandbox-${sequence}`, user_id: "example", body: draft.body, category: draft.category, link: null, shipped_on: now.slice(0, 10), created_at: now };
  }, [draft, sequence]);
  const treeShips = useMemo(() => draftShip ? [...exampleShips, draftShip] : exampleShips, [draftShip, exampleShips]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let clean: DraftShip;
    try {
      clean = parseDraftShip({ body, category });
    } catch {
      setError(`Add a ship of up to ${MAX_SHIP_LENGTH} characters.`);
      return;
    }
    setError("");
    setDraft(clean);
    setBody("");
    setCategory(clean.category);
    setSequence((current) => current + 1);
    try {
      window.localStorage.setItem(DRAFT_SHIP_KEY, JSON.stringify({ ...clean, id: crypto.randomUUID() }));
      setStored(true);
    } catch (storageError) {
      console.error("Could not store the test ship.", storageError);
      setStored(false);
      setError("Your leaf is only in this preview. Browser storage is unavailable, so it cannot carry over to sign-in.");
    }
  }

  function clearDraft() {
    try {
      window.localStorage.removeItem(DRAFT_SHIP_KEY);
      setDraft(null);
      setStored(false);
      setError("");
    } catch (storageError) {
      console.error("Could not remove the test ship.", storageError);
      setError("Your test ship could not be removed from browser storage.");
    }
  }

  return (
    <div className="landing-hero-mockup landing-sandbox" aria-label="Interactive example workspace">
      <div className="landing-hero-mockup-bar"><span aria-hidden="true">● ● ●</span><span>proof / your workspace</span><span>Try it · no account needed</span></div>
      <div className="landing-sandbox-grid">
        <div className="landing-sandbox-log">
          <p className="landing-sandbox-eyebrow">Your work, remembered.</p>
          <h2>A little progress, every day.</h2>
          <form onSubmit={submit}>
            <label className="sr-only" htmlFor="sandbox-ship">Log a small ship</label>
            <div className="landing-sandbox-input">
              <label className={`landing-sandbox-category landing-category-${category.toLowerCase()}`}>
                <span aria-hidden="true" className="landing-sandbox-category-dot" />
                <span className="sr-only">Ship category</span>
                <select value={category} onChange={(event) => {
                  const selected = CATEGORIES.find((item) => item === event.target.value);
                  if (selected) setCategory(selected);
                }}>
                  {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <span aria-hidden="true" className="landing-sandbox-category-chevron">⌄</span>
              </label>
              <input id="sandbox-ship" maxLength={MAX_SHIP_LENGTH} onChange={(event) => setBody(event.target.value)} placeholder="Log a small ship..." ref={inputRef} value={body} />
              <button type="submit">Ship <span aria-hidden="true">↵</span></button>
            </div>
          </form>
          {error && <p className="landing-sandbox-error" role="alert">{error}</p>}
          <div aria-label="Example ship feed" className="landing-sandbox-feed">
            <div className="landing-sandbox-feed-title"><span>Recent ships</span><span>Example</span></div>
            <AnimatePresence initial={false} mode="popLayout">
              {draft && <motion.div className="landing-sandbox-row" key={`draft-${sequence}`} initial={reducedMotion ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={reducedMotion ? undefined : { opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.25 }}>
                <span>Just now</span><span>{draft.body}</span><span className={`landing-category-${draft.category.toLowerCase()}`}>{draft.category}</span>
              </motion.div>}
            </AnimatePresence>
            <div className="landing-sandbox-row"><span>09:41</span><span>Built the first working version of my project.</span><span className="landing-category-code">Code</span></div>
            <div className="landing-sandbox-row"><span>11:24</span><span>Refined the onboarding flow.</span><span className="landing-category-design">Design</span></div>
          </div>
        </div>
        <div className="landing-sandbox-tree">
          <p className="landing-sandbox-tree-label">Example tree · 28 sample ships</p>
          <SandboxTree highlightShipId={draftShip?.id} pauseOffscreen rollCounter ships={treeShips} />
          {draft && stored && <p className="landing-sandbox-claim" role="status">Saved locally — <Link href={signedIn ? "/#daily-log" : "/login?next=%2F%23daily-log"}>{signedIn ? "Open your log" : "Sign up"} to keep your tree →</Link><button aria-label="Clear saved test ship" onClick={clearDraft} type="button">×</button></p>}
        </div>
      </div>
    </div>
  );
}
