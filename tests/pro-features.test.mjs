import assert from "node:assert/strict";
import test from "node:test";

import { MAX_PORTFOLIO_PROJECTS, parsePortfolioIds, portfolioPath } from "../lib/curated-portfolio.ts";
import { projectInsights } from "../lib/project-insights.ts";

const first = "11111111-1111-4111-8111-111111111111";
const second = "22222222-2222-4222-8222-222222222222";

test("portfolio links retain selection order and reject malformed or duplicate IDs", () => {
  const many = Array.from({ length: MAX_PORTFOLIO_PROJECTS + 1 }, (_, index) => `${index.toString(16).padStart(8, "0")}-1111-4111-8111-111111111111`);
  const mixedCase = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  assert.equal(portfolioPath("builder", [second, first]), `/builder/portfolio?projects=${second},${first}`);
  assert.deepEqual(parsePortfolioIds(`${second},${first}`), [second, first]);
  assert.equal(parsePortfolioIds(`${mixedCase},${mixedCase.toUpperCase()}`), null);
  assert.equal(parsePortfolioIds(`${first},bad`), null);
  assert.deepEqual(parsePortfolioIds(many.slice(0, MAX_PORTFOLIO_PROJECTS).join(",")), many.slice(0, MAX_PORTFOLIO_PROJECTS));
  assert.equal(parsePortfolioIds(many.join(",")), null);
  assert.equal(parsePortfolioIds(undefined), null);
});

test("project insights compare adjacent periods without counting unrelated or future updates", () => {
  const report = projectInsights(
    [{ id: first, title: "First" }, { id: second, title: "Second" }],
    [
      { project_id: first, created_at: "2026-11-01T00:00:00Z" },
      { project_id: first, created_at: "2026-11-30T23:59:59Z" },
      { project_id: first, created_at: "2026-10-31T23:59:59Z" },
      { project_id: second, created_at: "2026-10-02T00:00:00Z" },
      { project_id: second, created_at: "2026-10-01T23:59:59Z" },
      { project_id: second, created_at: "2026-12-01T00:00:00Z" },
      { project_id: "unknown", created_at: "2026-11-15T00:00:00Z" },
    ],
    "2026-11-30",
    30,
  );
  assert.equal(report.currentUpdates, 2);
  assert.equal(report.previousUpdates, 2);
  assert.equal(report.activeProjects, 1);
  assert.deepEqual(report.rows.map(({ title, current, previous }) => ({ title, current, previous })), [
    { title: "First", current: 2, previous: 1 },
    { title: "Second", current: 0, previous: 1 },
  ]);
});

test("project insights handle an empty history", () => {
  const report = projectInsights([{ id: first, title: "First" }], [], "2026-11-30", 90);
  assert.deepEqual(report.rows, []);
  assert.equal(report.activeProjects, 0);
});
