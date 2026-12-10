import Link from "next/link";
import type { Resource } from "@/lib/types";
import { formatCount, formatRelease } from "@/lib/search";
import { DownloadIcon, HeartIcon, LinkKindIcon, StarIcon } from "./Icons";

const TYPE_STYLES: Record<string, string> = {
  dataset: "bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-900",
  model: "bg-violet-50 text-violet-800 ring-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-900",
  benchmark: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-900",
  tool: "bg-teal-50 text-teal-800 ring-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-900",
};

export function TypeBadge({ type, className = "" }: { type: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset ${TYPE_STYLES[type] || TYPE_STYLES.tool} ${className}`}
    >
      {type}
    </span>
  );
}

export function Chip({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <span
      title={title}
      className="inline-flex items-center whitespace-nowrap rounded-full border border-line bg-surface-2 px-2 py-0.5 text-xs text-muted"
    >
      {children}
    </span>
  );
}

export function Metrics({ r, className = "" }: { r: Resource; className?: string }) {
  const m = r.metrics || {};
  const items = [
    m.downloads ? { icon: <DownloadIcon width={13} height={13} />, v: m.downloads, t: "Downloads in the last 30 days (Hugging Face)" } : null,
    m.likes ? { icon: <HeartIcon width={13} height={13} />, v: m.likes, t: "Likes on Hugging Face" } : null,
    m.stars ? { icon: <StarIcon width={13} height={13} />, v: m.stars, t: "Stars on GitHub" } : null,
  ].filter(Boolean) as { icon: React.ReactNode; v: number; t: string }[];
  if (!items.length) return null;
  return (
    <div className={`flex items-center gap-3 text-xs text-muted ${className}`}>
      {items.map((it) => (
        <span key={it.t} title={it.t} className="inline-flex items-center gap-1 tabular-nums">
          {it.icon}
          {formatCount(it.v)}
        </span>
      ))}
    </div>
  );
}

/** Max chips to show before collapsing into "+N". */
function Capped({ values, max, title }: { values: string[]; max: number; title: string }) {
  const shown = values.slice(0, max);
  const rest = values.length - shown.length;
  return (
    <>
      {shown.map((v) => (
        <Chip key={v}>{v}</Chip>
      ))}
      {rest > 0 && <Chip title={`${title}: ${values.slice(max).join(", ")}`}>+{rest}</Chip>}
    </>
  );
}

export default function ResourceCard({ r, layout = "grid" }: { r: Resource; layout?: "grid" | "list" }) {
  const href = `/r/${r.id}`;
  const org = r.organization || r.authors?.[0];
  return (
    <article
      className={`group relative flex rounded-xl border border-line bg-surface transition hover:border-accent/50 hover:shadow-[0_2px_20px_-8px_rgba(0,0,0,0.25)] ${
        layout === "grid" ? "flex-col gap-3 p-4" : "flex-col gap-2 p-4 sm:flex-row sm:items-start sm:gap-5"
      }`}
    >
      <div className={`min-w-0 ${layout === "list" ? "flex-1" : ""}`}>
        <div className="flex items-center gap-2">
          <TypeBadge type={r.type} />
          {r.featured && (
            <span className="text-[11px] font-medium text-accent" title="Hand-picked as a key resource">
              ★ Key resource
            </span>
          )}
          {(r.date || r.year) && <span className="ml-auto text-xs tabular-nums text-muted">{formatRelease(r)}</span>}
        </div>
        <h3 className="mt-2 text-[15px] font-semibold leading-snug">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-xl focus:outline-none group-hover:text-accent">
            {r.name}
          </Link>
        </h3>
        {org && <p className="mt-0.5 truncate text-xs text-muted">{org}</p>}
        <p className={`mt-2 text-sm leading-relaxed text-fg/80 ${layout === "grid" ? "line-clamp-3" : "line-clamp-2"}`}>{r.summary}</p>
      </div>

      <div className={`flex flex-col gap-2.5 ${layout === "grid" ? "mt-auto" : "sm:w-72 sm:shrink-0"}`}>
        <div className="flex flex-wrap gap-1.5">
          {r.multilingual ? (
            <>
              <Capped values={r.languages} max={2} title="Ethiopian languages" />
              <Chip title="Also covers many languages beyond Ethiopia">+ multilingual</Chip>
            </>
          ) : (
            <Capped values={r.languages} max={3} title="Languages" />
          )}
          <Capped values={r.tasks} max={layout === "grid" ? 2 : 3} title="Tasks" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <Metrics r={r} />
          <div className="relative z-10 ml-auto flex items-center gap-1">
            {r.links.slice(0, 4).map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                title={l.label}
                aria-label={`${l.label} (opens in new tab)`}
                className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-fg"
              >
                <LinkKindIcon kind={l.kind} width={15} height={15} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
