import type { Ship, ShipCategory } from "./types";

export function dashboardStats(ships: Ship[], today: string) {
  const end = new Date(`${today}T12:00:00.000Z`);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(end);
    date.setUTCDate(date.getUTCDate() - 6 + index);
    return date.toISOString().slice(0, 10);
  });
  const recent = ships.filter((ship) => ship.shipped_on >= days[0] && ship.shipped_on <= today);
  const categories = new Set<ShipCategory>();
  const shipsByDay = days.map((day) => recent.filter((ship) => ship.shipped_on === day).length);
  const categoriesByDay = days.map((day) => {
    for (const ship of recent) {
      if (ship.shipped_on === day) categories.add(ship.category);
    }
    return categories.size;
  });
  const monthDays = new Set(ships.filter((ship) => ship.shipped_on.startsWith(today.slice(0, 7)) && ship.shipped_on <= today).map((ship) => ship.shipped_on)).size;
  const categoryCounts = new Map<ShipCategory, number>();
  for (const ship of recent) categoryCounts.set(ship.category, (categoryCounts.get(ship.category) ?? 0) + 1);
  const orderedCategories = [...categoryCounts].sort((a, b) => b[1] - a[1]);
  return {
    weekShips: recent.length,
    monthDays,
    daysElapsed: end.getUTCDate(),
    categoryCount: categories.size,
    topCategory: orderedCategories.length && (orderedCategories.length === 1 || orderedCategories[0][1] > orderedCategories[1][1]) ? orderedCategories[0][0] : null,
    shipsByDay,
    categoriesByDay,
  };
}

export function sparklinePath(values: number[]) {
  const max = Math.max(1, ...values);
  const denominator = Math.max(1, values.length - 1);
  return values.map((value, index) => `${index ? "L" : "M"}${2 + (index / denominator) * 116} ${40 - (value / max) * 34}`).join(" ");
}
