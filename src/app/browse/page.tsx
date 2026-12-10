import type { Metadata } from "next";
import Link from "next/link";
import { TypeBadge } from "@/components/ResourceCard";
import { resources } from "@/lib/data";
import { formatRelease } from "@/lib/search";
import { absUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "All AI datasets and models for Ethiopian languages (A–Z)",
  description: "Alphabetical list of every dataset, model, benchmark and tool in EthioAI Hub for Amharic, Tigrinya, Afaan Oromo, Somali, Ge'ez and more.",
  alternates: { canonical: absUrl("/browse") },
};

export default function Browse() {
  const sorted = [...resources].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
  const groups = new Map<string, typeof sorted>();
  for (const r of sorted) {
    const letter = /[a-z]/i.test(r.name[0]) ? r.name[0].toUpperCase() : "#";
    groups.set(letter, [...(groups.get(letter) || []), r]);
  }
  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight">All resources A–Z</h1>
      <p className="mt-2 text-muted">
        {resources.length} datasets, models, benchmarks and tools for Ethiopian languages.{" "}
        <Link href="/" className="text-accent hover:underline">
          Search and filter them
        </Link>
        .
      </p>
      <nav className="mt-6 flex flex-wrap gap-1" aria-label="Jump to letter">
        {[...groups.keys()].map((l) => (
          <a key={l} href={`#${l}`} className="grid h-8 w-8 place-items-center rounded-md border border-line text-sm hover:border-accent hover:text-accent">
            {l}
          </a>
        ))}
      </nav>
      {[...groups.entries()].map(([letter, items]) => (
        <section key={letter} id={letter} className="mt-10 scroll-mt-20">
          <h2 className="border-b border-line pb-2 text-lg font-semibold">{letter}</h2>
          <ul className="mt-2 divide-y divide-line">
            {items.map((r) => (
              <li key={r.id} className="flex items-start gap-3 py-3">
                <TypeBadge type={r.type} className="mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <Link href={`/r/${r.id}`} className="font-medium hover:text-accent">
                    {r.name}
                  </Link>
                  <p className="text-sm text-muted">
                    {[r.languages.slice(0, 4).join(", "), r.tasks.slice(0, 2).join(", "), formatRelease(r)].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
