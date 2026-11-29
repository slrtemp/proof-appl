export const MAX_PORTFOLIO_PROJECTS = 20;

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parsePortfolioIds(value: string | undefined): string[] | null {
  if (!value) return null;
  const ids = value.split(",");
  if (ids.length > MAX_PORTFOLIO_PROJECTS || ids.some((id) => !uuid.test(id)) || new Set(ids.map((id) => id.toLowerCase())).size !== ids.length) return null;
  return ids;
}

export function portfolioPath(username: string, ids: string[]): string {
  return `/${encodeURIComponent(username)}/portfolio?projects=${ids.join(",")}`;
}
