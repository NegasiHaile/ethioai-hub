import { EMPTY_FILTERS, type Filters, type SortKey } from "./types";

const LIST_KEYS = {
  types: "type",
  languages: "lang",
  tasks: "task",
  modalities: "modality",
  licenses: "license",
  domains: "domain",
} as const;

const SORTS: SortKey[] = ["relevance", "popular", "newest", "oldest", "name"];

export function filtersToQuery(f: Filters): string {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set("q", f.q.trim());
  for (const [key, param] of Object.entries(LIST_KEYS)) {
    const values = f[key as keyof typeof LIST_KEYS];
    if (values.length) p.set(param, values.join("|"));
  }
  if (f.yearFrom) p.set("from", String(f.yearFrom));
  if (f.yearTo) p.set("to", String(f.yearTo));
  if (f.ethiopiaOnly) p.set("focused", "1");
  if (f.hasPaper) p.set("paper", "1");
  if (f.sort !== EMPTY_FILTERS.sort) p.set("sort", f.sort);
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function queryToFilters(search: string): Filters {
  const p = new URLSearchParams(search);
  const f: Filters = { ...EMPTY_FILTERS };
  f.q = p.get("q") || "";
  for (const [key, param] of Object.entries(LIST_KEYS)) {
    const v = p.get(param);
    f[key as keyof typeof LIST_KEYS] = v ? v.split("|").filter(Boolean) : [];
  }
  const num = (k: string) => (p.get(k) && Number(p.get(k))) || null;
  f.yearFrom = num("from");
  f.yearTo = num("to");
  f.ethiopiaOnly = p.get("focused") === "1";
  f.hasPaper = p.get("paper") === "1";
  const sort = p.get("sort") as SortKey;
  f.sort = SORTS.includes(sort) ? sort : EMPTY_FILTERS.sort;
  return f;
}
