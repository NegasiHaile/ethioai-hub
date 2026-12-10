import type { Filters, Resource } from "./types";

/** Popularity on one scale across sources: HF downloads, likes and GitHub stars. */
export function popularity(r: Resource): number {
  const m = r.metrics || {};
  return Math.log10(1 + (m.downloads || 0)) + 2 * Math.log10(1 + (m.likes || 0)) + 2 * Math.log10(1 + (m.stars || 0));
}

const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'`]/g, "");

/** Common shorthands people type, mapped to words present in the data. */
const SYNONYMS: Record<string, string[]> = {
  asr: ["speech recognition"],
  stt: ["speech recognition"],
  tts: ["text-to-speech"],
  mt: ["machine translation"],
  ner: ["named entity recognition"],
  pos: ["part-of-speech"],
  qa: ["question answering"],
  llm: ["text generation", "language modeling", "instruction"],
  oromo: ["afaan oromo"],
  oromiffa: ["afaan oromo"],
  tigrigna: ["tigrinya"],
  geez: ["ge'ez"],
  amh: ["amharic"],
};

function haystack(r: Resource) {
  return {
    name: normalise(r.name),
    tags: normalise([...r.tasks, ...r.languages, r.type, r.modality, ...(r.domains || [])].join(" ")),
    people: normalise([r.organization || "", ...(r.authors || []), r.hf_id || "", r.github_repo || ""].join(" ")),
    text: normalise(`${r.summary} ${r.description || ""} ${r.license || ""}`),
  };
}

const cache = new WeakMap<Resource, ReturnType<typeof haystack>>();

/** Score a resource against a free-text query. 0 means "no match". */
export function scoreQuery(r: Resource, query: string): number {
  const terms = normalise(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return 1;
  let h = cache.get(r);
  if (!h) cache.set(r, (h = haystack(r)));
  let score = 0;
  for (const term of terms) {
    const variants = [term, ...(SYNONYMS[term] || [])];
    let best = 0;
    for (const v of variants) {
      if (h.name === v) best = Math.max(best, 12);
      else if (h.name.startsWith(v)) best = Math.max(best, 9);
      else if (new RegExp(`\\b${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(h.name)) best = Math.max(best, 7);
      else if (h.name.includes(v)) best = Math.max(best, 5);
      if (h.tags.includes(v)) best = Math.max(best, 4);
      if (h.people.includes(v)) best = Math.max(best, 3);
      if (h.text.includes(v)) best = Math.max(best, 1.5);
    }
    if (best === 0) return 0; // every term must match somewhere
    score += best;
  }
  return score;
}

export const hasPaper = (r: Resource) => r.links.some((l) => l.kind === "paper");

/** Benchmarks are evaluation datasets, so they also count as datasets. */
export const typeValues = (r: Resource) => (r.type === "benchmark" ? ["benchmark", "dataset"] : [r.type]);

/** Sortable release key: exact date when known, otherwise the year (placed after dated items of that year). */
export const releaseKey = (r: Resource) => r.date || (r.year ? `${r.year}-00-00` : "");

/** Number of resources matching everything except the given facet. */
export function countIgnoring(resources: Resource[], f: Filters, key: keyof Filters): number {
  return resources.filter((r) => matches(r, f, key) && scoreQuery(r, f.q) > 0).length;
}

/** Apply filters except the facet named in `skip` (used to compute facet counts). */
export function matches(r: Resource, f: Filters, skip?: keyof Filters): boolean {
  const anyOf = (selected: string[], values: string[]) => !selected.length || selected.some((s) => values.includes(s));
  if (skip !== "types" && !anyOf(f.types, typeValues(r))) return false;
  if (skip !== "languages" && !anyOf(f.languages, r.languages)) return false;
  if (skip !== "tasks" && !anyOf(f.tasks, r.tasks)) return false;
  if (skip !== "modalities" && !anyOf(f.modalities, [r.modality])) return false;
  if (skip !== "licenses" && !anyOf(f.licenses, [licenseFamily(r.license)])) return false;
  if (skip !== "domains" && !anyOf(f.domains, r.domains || [])) return false;
  if (f.yearFrom && (!r.year || r.year < f.yearFrom)) return false;
  if (f.yearTo && (!r.year || r.year > f.yearTo)) return false;
  if (f.ethiopiaOnly && r.multilingual) return false;
  if (f.hasPaper && !hasPaper(r)) return false;
  return true;
}

/** Group licences into a short list of families for filtering. */
export function licenseFamily(license?: string | null): string {
  if (!license) return "Unspecified";
  const l = license.toLowerCase();
  if (l.includes("nc")) return "Non-commercial";
  if (l.startsWith("cc0") || l.includes("public domain")) return "CC0 / Public domain";
  if (l.startsWith("cc-by") || l.startsWith("cc by")) return "CC-BY / CC-BY-SA";
  if (l === "mit" || l.startsWith("apache") || l.startsWith("bsd")) return "MIT / Apache / BSD";
  if (l.includes("gpl")) return "GPL family";
  if (l.includes("llama") || l.includes("gemma") || l.includes("openrail") || l.includes("rail")) return "Model licence (Llama, RAIL…)";
  return "Other";
}

export function search(resources: Resource[], f: Filters): Resource[] {
  const scored: { r: Resource; s: number }[] = [];
  for (const r of resources) {
    if (!matches(r, f)) continue;
    const s = scoreQuery(r, f.q);
    // Small boost so hand-picked key resources lead among equally good matches.
    if (s > 0) scored.push({ r, s: s + (f.q && r.featured ? 2 : 0) });
  }
  const sort = f.sort === "relevance" && !f.q.trim() ? "featured" : f.sort;
  const byPop = (a: Resource, b: Resource) => popularity(b) - popularity(a);
  scored.sort((a, b) => {
    switch (sort) {
      case "relevance":
        return b.s - a.s || byPop(a.r, b.r);
      case "featured":
        return Number(!!b.r.featured) - Number(!!a.r.featured) || byPop(a.r, b.r);
      case "popular":
        return byPop(a.r, b.r);
      case "newest":
        return releaseKey(b.r).localeCompare(releaseKey(a.r)) || byPop(a.r, b.r);
      case "oldest":
        return (releaseKey(a.r) || "9999").localeCompare(releaseKey(b.r) || "9999") || a.r.name.localeCompare(b.r.name);
      case "name":
        return a.r.name.localeCompare(b.r.name);
      default:
        return 0;
    }
  });
  return scored.map((x) => x.r);
}

/** Count values of one facet over resources matching all *other* filters. */
export function facetCounts(
  resources: Resource[],
  f: Filters,
  key: "types" | "languages" | "tasks" | "modalities" | "licenses" | "domains",
): [string, number][] {
  const counts = new Map<string, number>();
  for (const r of resources) {
    if (!matches(r, f, key) || scoreQuery(r, f.q) === 0) continue;
    const values =
      key === "types"
        ? typeValues(r)
        : key === "languages"
          ? r.languages
          : key === "tasks"
            ? r.tasks
            : key === "modalities"
              ? [r.modality]
              : key === "licenses"
                ? [licenseFamily(r.license)]
                : r.domains || [];
    for (const v of new Set(values)) counts.set(v, (counts.get(v) || 0) + 1);
  }
  // Keep selected values visible even when their count drops to 0.
  for (const v of f[key]) if (!counts.has(v)) counts.set(v, 0);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function formatCount(n?: number): string {
  if (!n) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k`;
  return String(n);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "May 2026" when the exact date is known, else the year. Use `long` for "7 May 2026". */
export function formatRelease(r: Resource, long = false): string {
  if (r.date) {
    const [y, m, d] = r.date.split("-").map(Number);
    return long ? `${d} ${MONTHS[m - 1]} ${y}` : `${MONTHS[m - 1]} ${y}`;
  }
  return r.year ? String(r.year) : "";
}
