export type InsightProject = { id: string; title: string };
export type InsightUpdate = { project_id: string; created_at: string };

export function projectInsights(projects: InsightProject[], updates: InsightUpdate[], today: string, range: number) {
  const end = new Date(`${today}T00:00:00.000Z`).getTime() + 86400000;
  const start = end - range * 86400000;
  const previousStart = start - range * 86400000;
  const counts = new Map(projects.map((project) => [project.id, { current: 0, previous: 0 }]));
  for (const update of updates) {
    const time = Date.parse(update.created_at);
    const count = counts.get(update.project_id);
    if (!count) continue;
    if (time >= start && time < end) count.current++;
    else if (time >= previousStart && time < start) count.previous++;
  }
  const rows = projects.map((project) => ({ ...project, ...counts.get(project.id)! }))
    .filter((project) => project.current > 0 || project.previous > 0)
    .sort((a, b) => b.current - a.current || b.previous - a.previous || a.title.localeCompare(b.title));
  return {
    rows,
    currentUpdates: rows.reduce((sum, row) => sum + row.current, 0),
    previousUpdates: rows.reduce((sum, row) => sum + row.previous, 0),
    activeProjects: rows.filter((row) => row.current > 0).length,
  };
}
