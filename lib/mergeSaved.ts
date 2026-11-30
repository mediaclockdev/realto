import { useEffect, useState } from "react";
import { Endpoints } from "./api/Endpoints";
import { categoryImages, listItems, type ApiCategory } from "./api/categories";

export type SavedKey = "languages" | "agency" | "brokerages" | "hotels" | "studentPartners" | "commercialAgencies";

// Admin-managed rows; stays empty if the API fails, so the built-in items keep showing
export function useSaved(key: SavedKey) {
  const [saved, setSaved] = useState<ApiCategory[]>([]);
  useEffect(() => {
    listItems(Endpoints[key]).then((res) => setSaved(res.data ?? []));
  }, [key]);
  return saved;
}

// "Nab bank" and "NAB", or "Ray White" and "raywhite", are the same item
const nameKey = (name: unknown) =>
  String(name ?? "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "").replace(/bank$/, "");

// Saved rows replace the built-in item with the same name, inactive ones hide it, and new ones go last.
// `make` gets the saved image (if any) and the built-in item (if any); return null to skip a row with nothing to show.
export function mergeSaved<T extends { name: string }>(
  builtIn: T[],
  saved: ApiCategory[],
  make: (row: ApiCategory, image: string | undefined, old?: T) => T | null,
  field = "name",
): T[] {
  const rows = new Map(saved.map((r) => [nameKey(r[field]), r]));
  const used = new Set<string>();
  const merged = builtIn.map((old) => {
    const key = nameKey(old.name);
    const row = rows.get(key);
    if (!row) return old;
    used.add(key);
    return row.status === "inactive" ? null : make(row, categoryImages(row)[0], old);
  });
  const added = [...rows]
    .filter(([key, row]) => !used.has(key) && row.status !== "inactive")
    .map(([, row]) => make(row, categoryImages(row)[0]));
  return [...merged, ...added].filter((x): x is T => x !== null);
}
