import assert from "node:assert/strict";
import test from "node:test";
import { dashboardStats, sparklinePath } from "../lib/dashboard-stats.ts";

test("dashboard stats use the user's last seven days and exclude future entries", () => {
  const ships = [
    { shipped_on: "2026-03-01", category: "Code" },
    { shipped_on: "2026-03-02", category: "Code" },
    { shipped_on: "2026-03-03", category: "Design" },
    { shipped_on: "2026-03-04", category: "Learning" },
    { shipped_on: "2026-02-25", category: "Launch" },
    { shipped_on: "2026-02-24", category: "Marketing" },
  ];
  const stats = dashboardStats(ships, "2026-03-03");
  assert.equal(stats.weekShips, 4);
  assert.equal(stats.monthDays, 3);
  assert.equal(stats.daysElapsed, 3);
  assert.equal(stats.categoryCount, 3);
  assert.equal(stats.topCategory, "Code");
  assert.deepEqual(stats.shipsByDay, [1, 0, 0, 0, 1, 1, 1]);
  assert.deepEqual(stats.categoriesByDay, [1, 1, 1, 1, 2, 2, 3]);
});

test("empty and tied histories do not invent a leading category", () => {
  const empty = dashboardStats([], "2026-01-01");
  assert.equal(empty.topCategory, null);
  assert.equal(empty.weekShips, 0);
  assert.deepEqual(empty.shipsByDay, [0, 0, 0, 0, 0, 0, 0]);
  const tied = dashboardStats([{ shipped_on: "2026-01-01", category: "Code" }, { shipped_on: "2026-01-01", category: "Design" }], "2026-01-01");
  assert.equal(tied.topCategory, null);
  assert.equal(sparklinePath([0, 1, 0]), "M2 40 L60 6 L118 40");
});
