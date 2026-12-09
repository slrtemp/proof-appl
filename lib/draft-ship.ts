import { CATEGORIES, type ShipCategory } from "@/lib/types";

export const DRAFT_SHIP_KEY = "proof_draft_ship";
export const MAX_SHIP_LENGTH = 280;

export type DraftShip = { body: string; category: ShipCategory };

export function parseDraftShip(value: unknown): DraftShip {
  if (!value || typeof value !== "object" || !("body" in value) || !("category" in value)) {
    throw new Error("The saved test ship is invalid.");
  }
  const body = typeof value.body === "string" ? value.body.replace(/[\u0000-\u001F\u007F]/g, " ").trim() : "";
  const category = CATEGORIES.find((item) => item === value.category);
  if (!body || body.length > MAX_SHIP_LENGTH || !category) {
    throw new Error("The saved test ship is invalid.");
  }
  return { body, category };
}
