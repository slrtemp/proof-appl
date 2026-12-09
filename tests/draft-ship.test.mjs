import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

const draftUrl = new URL("../lib/draft-ship.ts", import.meta.url).href;
const typesUrl = new URL("../lib/types.ts", import.meta.url).href;
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL === draftUrl && specifier === "@/lib/types") {
      return nextResolve(typesUrl, context);
    }
    return nextResolve(specifier, context);
  },
});
const { parseDraftShip } = await import(draftUrl);
hooks.deregister();

test("valid drafts are sanitized and retain their category", () => {
  assert.deepEqual(parseDraftShip({ body: "  Fixed\nan edge case  ", category: "Design" }), {
    body: "Fixed an edge case",
    category: "Design",
  });
  assert.equal(parseDraftShip({ body: "a".repeat(280), category: "Code" }).body.length, 280);
});

test("invalid saved drafts cannot be imported", () => {
  for (const draft of [null, {}, { body: " \n ", category: "Code" }, { body: "a".repeat(281), category: "Code" }, { body: "test", category: "Other" }, { body: 42, category: "Code" }]) {
    assert.throws(() => parseDraftShip(draft), /invalid/);
  }
});
