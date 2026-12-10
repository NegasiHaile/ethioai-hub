"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Filters, Resource, SortKey } from "@/lib/types";
import { EMPTY_FILTERS } from "@/lib/types";
import { countIgnoring, facetCounts, search } from "@/lib/search";
import { filtersToQuery, queryToFilters } from "@/lib/url";
import ResourceCard from "./ResourceCard";
import Select from "./Select";
import { ChevronIcon, FilterIcon, GridIcon, ListIcon, SearchIcon, XIcon } from "./Icons";

const PAGE = 24;

type ListKey = "types" | "languages" | "tasks" | "modalities" | "licenses" | "domains";

const TYPE_TABS = [
  { value: "", label: "All" },
  { value: "dataset", label: "Datasets" },
  { value: "model", label: "Models" },
  { value: "benchmark", label: "Benchmarks" },
  { value: "tool", label: "Tools" },
];

const SORTS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "relevance", label: "Best match" },
  { value: "popular", label: "Most popular" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name (A–Z)" },
];

const QUICK_SEARCHES = ["Speech recognition", "Machine translation", "LLM", "Sentiment", "NER", "OCR", "Text-to-speech", "Hate speech"];

const MODALITY_LABEL: Record<string, string> = {
  text: "Text",
  speech: "Speech / audio",
  vision: "Images / vision",
  multimodal: "Multimodal",
  tabular: "Tabular",
};

export default function Explorer({ resources, years }: { resources: Resource[]; years: number[] }) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [ready, setReady] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [drawer, setDrawer] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Read state from the URL once, and keep it in sync on back/forward.
  useEffect(() => {
    const read = () => setFilters(queryToFilters(window.location.search));
    read();
    const saved = window.localStorage.getItem("layout");
    if (saved === "list" || saved === "grid") setLayout(saved);
    setReady(true);
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const qs = filtersToQuery(filters);
    if (qs !== window.location.search) window.history.replaceState(null, "", window.location.pathname + qs);
    setLimit(PAGE);
  }, [filters, ready]);

  // "/" focuses search, Esc clears it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = /input|textarea|select/i.test(target.tagName);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") setDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
  }, [drawer]);

  // Typing a search switches the default "newest" order to "best match"; clearing it switches back.
  const update = useCallback(
    (patch: Partial<Filters>) =>
      setFilters((f) => {
        const next = { ...f, ...patch };
        if (patch.q !== undefined && patch.sort === undefined) {
          const had = !!f.q.trim();
          const has = !!next.q.trim();
          if (!had && has && f.sort === "newest") next.sort = "relevance";
          if (had && !has && f.sort === "relevance") next.sort = "newest";
        }
        return next;
      }),
    [],
  );
  const toggle = useCallback(
    (key: ListKey, value: string) =>
      setFilters((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] })),
    [],
  );

  const results = useMemo(() => search(resources, filters), [resources, filters]);
  const facets = useMemo(
    () => ({
      types: facetCounts(resources, filters, "types"),
      languages: facetCounts(resources, filters, "languages"),
      tasks: facetCounts(resources, filters, "tasks"),
      modalities: facetCounts(resources, filters, "modalities"),
      licenses: facetCounts(resources, filters, "licenses"),
      domains: facetCounts(resources, filters, "domains"),
    }),
    [resources, filters],
  );
  const typeCount = (t: string) => (t ? facets.types.find(([v]) => v === t)?.[1] || 0 : countIgnoring(resources, filters, "types"));

  const active: { label: string; clear: () => void }[] = [
    ...(filters.q ? [{ label: `“${filters.q}”`, clear: () => update({ q: "" }) }] : []),
    ...(["languages", "tasks", "modalities", "domains", "licenses"] as ListKey[]).flatMap((k) =>
      filters[k].map((v) => ({ label: k === "modalities" ? MODALITY_LABEL[v] || v : v, clear: () => toggle(k, v) })),
    ),
    ...(filters.yearFrom || filters.yearTo
      ? [{ label: `${filters.yearFrom || "…"}–${filters.yearTo || "…"}`, clear: () => update({ yearFrom: null, yearTo: null }) }]
      : []),
    ...(filters.ethiopiaOnly ? [{ label: "Ethiopia-focused only", clear: () => update({ ethiopiaOnly: false }) }] : []),
    ...(filters.hasPaper ? [{ label: "Has a paper", clear: () => update({ hasPaper: false }) }] : []),
  ];
  const sidebarActive = active.filter((a) => !a.label.startsWith("“")).length;
  const clearAll = () => setFilters({ ...EMPTY_FILTERS, sort: filters.sort, types: filters.types });

  const sidebar = (
    <div className="space-y-1">
      <Toggle label="Ethiopia-focused only" hint="Hide massively multilingual resources" checked={filters.ethiopiaOnly} onChange={(v) => update({ ethiopiaOnly: v })} />
      <Toggle label="Has a paper" checked={filters.hasPaper} onChange={(v) => update({ hasPaper: v })} />
      <Facet title="Language" items={facets.languages} selected={filters.languages} onToggle={(v) => toggle("languages", v)} initial={8} />
      <Facet title="Task" items={facets.tasks} selected={filters.tasks} onToggle={(v) => toggle("tasks", v)} initial={8} searchable />
      <Facet
        title="Modality"
        items={facets.modalities}
        selected={filters.modalities}
        onToggle={(v) => toggle("modalities", v)}
        render={(v) => MODALITY_LABEL[v] || v}
      />
      <Facet title="Domain" items={facets.domains} selected={filters.domains} onToggle={(v) => toggle("domains", v)} initial={6} defaultOpen={false} />
      <Facet title="Licence" items={facets.licenses} selected={filters.licenses} onToggle={(v) => toggle("licenses", v)} defaultOpen={false} />
      <Section title="Year" defaultOpen={false}>
        <div className="flex items-center gap-2 px-1 pb-2 text-sm">
          <YearSelect value={filters.yearFrom} years={years} placeholder="From" onChange={(v) => update({ yearFrom: v })} />
          <span className="text-muted">–</span>
          <YearSelect value={filters.yearTo} years={years} placeholder="To" onChange={(v) => update({ yearTo: v })} />
        </div>
      </Section>
    </div>
  );

  return (
    <>
      {/* Search hero */}
      <section className="rounded-3xl border border-accent/15 bg-gradient-to-b from-accent-soft to-surface px-4 py-10 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-7 text-balance text-center font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Find AI datasets and models for <span className="italic text-accent">Ethiopian languages</span>
          </h1>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="relative flex items-center rounded-2xl border-2 border-accent/30 bg-surface shadow-[0_8px_30px_-12px_rgb(var(--accent-rgb)/0.35)] transition focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15"
          >
            <label htmlFor="q" className="sr-only">
              Search datasets and models
            </label>
            <SearchIcon className="pointer-events-none ml-4 shrink-0 text-accent" width={22} height={22} />
            <input
              ref={searchRef}
              id="q"
              type="search"
              autoComplete="off"
              value={filters.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="Search datasets and models: “amharic asr”, “tigrinya ner”…"
              className="h-14 min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted/80 sm:h-16 sm:text-lg [&::-webkit-search-cancel-button]:hidden"
            />
            {filters.q ? (
              <button type="button" onClick={() => update({ q: "" })} className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label="Clear search">
                <XIcon />
              </button>
            ) : (
              <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-xs text-muted sm:inline" title="Press / to search">
                /
              </kbd>
            )}
            <button type="submit" className="m-1.5 ml-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg transition hover:brightness-110 sm:px-6 sm:py-3">
              Search
            </button>
          </form>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
            {QUICK_SEARCHES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => update({ q: s.toLowerCase() })}
                className="rounded-full border border-line bg-surface px-3 py-1 text-fg/75 transition hover:border-accent hover:text-accent"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div ref={resultsRef} className="scroll-mt-20 pt-8">
        {/* Type tabs */}
        <div className="flex items-end justify-between gap-4 border-b border-line">
          <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Resource type">
            {TYPE_TABS.map((t) => {
              const activeTab = t.value ? filters.types.length === 1 && filters.types[0] === t.value : filters.types.length === 0;
              return (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => update({ types: t.value ? [t.value] : [] })}
                  aria-current={activeTab ? "page" : undefined}
                  className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-3 pb-2.5 pt-1 text-sm font-medium transition ${
                    activeTab ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg"
                  }`}
                >
                  {t.label}
                  <span className={`rounded-full px-1.5 text-xs tabular-nums ${activeTab ? "bg-accent-soft text-accent" : "bg-surface-2 text-muted"}`}>
                    {typeCount(t.value)}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 flex gap-8">
          {/* Sidebar (desktop) */}
          <aside className="hidden w-60 shrink-0 lg:block" aria-label="Filters">
            <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pb-8 pr-1 thin-scroll">
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 className="text-sm font-semibold">Filters</h2>
                {sidebarActive > 0 && (
                  <button type="button" onClick={clearAll} className="text-xs text-accent hover:underline">
                    Clear all
                  </button>
                )}
              </div>
              {sidebar}
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawer(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm lg:hidden"
              >
                <FilterIcon />
                Filters
                {sidebarActive > 0 && <span className="rounded-full bg-accent px-1.5 text-xs text-accent-fg">{sidebarActive}</span>}
              </button>
              <p className="text-sm text-muted" aria-live="polite">
                <span className="font-semibold tabular-nums text-fg">{results.length}</span> {results.length === 1 ? "result" : "results"}
              </p>
              <div className="ml-auto flex items-center gap-2">
                <Select
                  label="Sort by"
                  prefix="Sort:"
                  align="right"
                  value={filters.sort}
                  onChange={(v) => update({ sort: v })}
                  options={SORTS.map((o) => ({ value: o.value, label: o.value === "relevance" && !filters.q ? "Featured" : o.label }))}
                  className="w-48"
                />
                <div className="hidden rounded-lg border border-line bg-surface p-0.5 sm:flex" role="group" aria-label="Layout">
                  {(["grid", "list"] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => {
                        setLayout(l);
                        window.localStorage.setItem("layout", l);
                      }}
                      aria-pressed={layout === l}
                      aria-label={l === "grid" ? "Grid view" : "List view"}
                      className={`rounded-md p-1.5 ${layout === l ? "bg-surface-2 text-fg" : "text-muted hover:text-fg"}`}
                    >
                      {l === "grid" ? <GridIcon /> : <ListIcon />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active filters */}
            {active.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {active.map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={a.clear}
                    className="inline-flex items-center gap-1 rounded-full bg-accent-soft py-0.5 pl-2.5 pr-1.5 text-xs font-medium text-accent hover:brightness-95"
                  >
                    {a.label}
                    <XIcon width={12} height={12} />
                  </button>
                ))}
                <button type="button" onClick={() => setFilters({ ...EMPTY_FILTERS, sort: filters.sort })} className="ml-1 text-xs text-muted hover:text-fg hover:underline">
                  Reset
                </button>
              </div>
            )}

            {/* Results */}
            {results.length > 0 ? (
              <div className={`mt-5 grid gap-4 ${layout === "grid" ? "sm:grid-cols-2 2xl:grid-cols-3" : "grid-cols-1"}`}>
                {results.slice(0, limit).map((r) => (
                  <ResourceCard key={r.id} r={r} layout={layout} />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-line px-6 py-16 text-center">
                <p className="text-lg font-medium">Nothing matches these filters.</p>
                <p className="mt-1 text-sm text-muted">Try fewer words, a shorthand such as “asr” or “mt”, or remove a filter.</p>
                <button
                  type="button"
                  onClick={() => setFilters(EMPTY_FILTERS)}
                  className="mt-5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:brightness-110"
                >
                  Clear search and filters
                </button>
              </div>
            )}

            {results.length > limit && (
              <div className="mt-8 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLimit((l) => l + PAGE)}
                  className="rounded-lg border border-line bg-surface px-5 py-2 text-sm font-medium hover:border-accent hover:text-accent"
                >
                  Show more
                </button>
                <p className="text-xs text-muted">
                  Showing {limit} of {results.length}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[min(22rem,100%)] flex-col bg-bg shadow-xl">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-semibold">Filters</h2>
              <button type="button" onClick={() => setDrawer(false)} className="rounded-md p-1.5 hover:bg-surface-2" aria-label="Close filters">
                <XIcon />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-3">{sidebar}</div>
            <div className="flex gap-2 border-t border-line p-3">
              <button type="button" onClick={clearAll} className="flex-1 rounded-lg border border-line py-2 text-sm">
                Clear
              </button>
              <button type="button" onClick={() => setDrawer(false)} className="flex-1 rounded-lg bg-accent py-2 text-sm font-medium text-accent-fg">
                Show {results.length} results
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------------------------------------------------------------- */

function Section({ title, children, defaultOpen = true, badge }: { title: string; children: React.ReactNode; defaultOpen?: boolean; badge?: number }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-line pt-1 first:border-t-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-md px-1 py-2 text-left text-[13px] font-semibold uppercase tracking-wide text-muted hover:text-fg"
      >
        <span className="flex items-center gap-2">
          {title}
          {!!badge && <span className="rounded-full bg-accent px-1.5 text-[10px] text-accent-fg">{badge}</span>}
        </span>
        <ChevronIcon width={14} height={14} className={`transition ${open ? "" : "-rotate-90"}`} />
      </button>
      {open && children}
    </div>
  );
}

function Facet({
  title,
  items,
  selected,
  onToggle,
  initial = 10,
  searchable = false,
  defaultOpen = true,
  render = (v) => v,
}: {
  title: string;
  items: [string, number][];
  selected: string[];
  onToggle: (v: string) => void;
  initial?: number;
  searchable?: boolean;
  defaultOpen?: boolean;
  render?: (v: string) => string;
}) {
  const [all, setAll] = useState(false);
  const [q, setQ] = useState("");
  if (!items.length) return null;
  const filtered = q ? items.filter(([v]) => v.toLowerCase().includes(q.toLowerCase())) : items;
  const shown = all || q ? filtered : filtered.slice(0, initial);
  return (
    <Section title={title} defaultOpen={defaultOpen || selected.length > 0} badge={selected.length}>
      {searchable && items.length > initial && (
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Find a ${title.toLowerCase()}…`}
          className="mb-1 h-8 w-full rounded-md border border-line bg-surface px-2 text-sm outline-none focus:border-accent"
        />
      )}
      <ul className="pb-2">
        {shown.map(([value, count]) => {
          const checked = selected.includes(value);
          return (
            <li key={value}>
              <label
                className={`flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1 text-sm hover:bg-surface-2 ${count === 0 && !checked ? "opacity-45" : ""}`}
              >
                <input type="checkbox" checked={checked} onChange={() => onToggle(value)} className="h-4 w-4 rounded accent-[var(--accent)]" />
                <span className="min-w-0 flex-1 truncate">{render(value)}</span>
                <span className="text-xs tabular-nums text-muted">{count}</span>
              </label>
            </li>
          );
        })}
      </ul>
      {!q && filtered.length > initial && (
        <button type="button" onClick={() => setAll(!all)} className="mb-2 px-1 text-xs font-medium text-accent hover:underline">
          {all ? "Show less" : `Show all ${filtered.length}`}
        </button>
      )}
    </Section>
  );
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 rounded-md px-1 py-1.5 hover:bg-surface-2">
      <span>
        <span className="block text-sm">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="h-5 w-9 rounded-full bg-line transition peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/40" />
        <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-4" />
      </span>
    </label>
  );
}

function YearSelect({ value, years, placeholder, onChange }: { value: number | null; years: number[]; placeholder: string; onChange: (v: number | null) => void }) {
  return (
    <Select
      label={`${placeholder} year`}
      prefix={`${placeholder}:`}
      value={value ?? 0}
      onChange={(v) => onChange(v || null)}
      options={[{ value: 0, label: "Any" }, ...years.map((y) => ({ value: y, label: String(y) }))]}
      className="flex-1"
    />
  );
}
