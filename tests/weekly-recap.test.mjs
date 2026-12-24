import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

const root = new URL("../lib/", import.meta.url);
const aliases = new Map(["recap", "streaks", "types", "dates"].map((name) => [`@/lib/${name}`, new URL(`${name}.ts`, root).href]));
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(aliases.get(specifier) ?? specifier, context);
  },
});
const { buildWeeklyRecap, formatRecapEmail, lastCompletedWeekEnd, recapHighlight } = await import(new URL("recap.ts", root).href);
hooks.deregister();

test("Sunday and Monday use the same completed week and email carries the previous answer", () => {
  assert.equal(lastCompletedWeekEnd("2026-12-27"), "2026-12-26");
  assert.equal(lastCompletedWeekEnd("2026-12-28"), "2026-12-26");
  const recap = buildWeeklyRecap([
    { shipped_on: "2026-12-20", category: "Code" },
    { shipped_on: "2026-12-21", category: "Code" },
    { shipped_on: "2026-12-23", category: "Design" },
    { shipped_on: "2026-12-27", category: "Launch" },
  ], [], { endDate: "2026-12-26", timeZone: "UTC" });
  assert.equal(recapHighlight(recap), "This week’s highlight: Code.");
  assert.equal(recap.total, 3);
  const email = formatRecapEmail(recap, { app: "https://example.test/", unsubscribe: "https://example.test/unsubscribe" }, "Publish a draft");
  assert.match(email.text, /^This week’s highlight: Code\./);
  assert.match(email.text, /Last week you planned: Publish a draft/);
  assert.match(email.text, /What are you shipping next\? https:\/\/example\.test\/login\?next=%2F%23weekly-recap-answer$/);
  assert.doesNotMatch(email.text, /streak/i);
});

test("a quiet recap has a friendly highlight and no invented category", () => {
  const recap = buildWeeklyRecap([], [], { endDate: "2026-12-26", timeZone: "UTC" });
  assert.equal(recap.total, 0);
  assert.equal(recapHighlight(recap), null);
  assert.doesNotMatch(formatRecapEmail(recap, { app: "https://example.test/", unsubscribe: "https://example.test/unsubscribe" }).text, /\b0\b/);
});
