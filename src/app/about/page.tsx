import type { Metadata } from "next";
import Link from "next/link";
import { stats } from "@/lib/data";
import { absUrl, LAST_UPDATED, REPO_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "What EthioAI Hub indexes, how entries are chosen and how to add a dataset or model for Ethiopian languages.",
  alternates: { canonical: absUrl("/about") },
};

export default function About() {
  const s = stats();
  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-12 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">About EthioAI Hub</h1>
      <div className="mt-6 space-y-10 leading-relaxed text-fg/85">
        <section className="space-y-3">
          <p>
            Datasets and models for Ethiopian languages are spread across Hugging Face, GitHub, Zenodo, university pages and paper appendices. EthioAI Hub collects
            them in one place so researchers, students and builders can find what already exists before starting from scratch.
          </p>
          <p>
            The index currently lists <strong>{s.total}</strong> resources: {s.datasets} datasets, {s.models} models, {s.benchmarks} benchmarks and {s.tools} tools
            covering {s.languages} Ethiopian languages and {s.tasks} tasks. Last reviewed: {LAST_UPDATED}.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-fg">What gets listed</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>Datasets, models, benchmarks and tools for Ethiopian languages, from Amharic, Tigrinya and Afaan Oromo to smaller languages such as Sidama, Wolaytta and Ge&apos;ez.</li>
            <li>
              Multilingual resources (for example NLLB, FLORES or Common Voice) when they include Ethiopian languages in a meaningful way. They are marked
              “multilingual”, and the <em>Ethiopia-focused only</em> switch hides them.
            </li>
            <li>Ethiopia-specific data beyond language, such as medical imaging or agriculture collected in Ethiopia.</li>
          </ul>
          <p className="mt-3">
            Every entry is reviewed by hand: links are checked, and the overview, licence and size come from the original source. Download and star counts are a
            snapshot taken at review time.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-fg">Searching tips</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              Search matches names, tasks, languages, authors and descriptions. All words must match, so <code className="rounded bg-surface-2 px-1">amharic asr</code>{" "}
              finds Amharic speech recognition.
            </li>
            <li>
              Shorthands work: <code className="rounded bg-surface-2 px-1">asr</code>, <code className="rounded bg-surface-2 px-1">tts</code>,{" "}
              <code className="rounded bg-surface-2 px-1">mt</code>, <code className="rounded bg-surface-2 px-1">ner</code>,{" "}
              <code className="rounded bg-surface-2 px-1">qa</code>, <code className="rounded bg-surface-2 px-1">llm</code>.
            </li>
            <li>
              Press <kbd className="rounded border border-line px-1 font-mono text-xs">/</kbd> to jump to the search box. The URL keeps your filters, so you can
              bookmark or share a view.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-fg">Add or correct a resource</h2>
          <p className="mt-3">
            Entries live in a single file, <code className="rounded bg-surface-2 px-1">src/data/resources.json</code>. Open a pull request that adds or edits an
            entry, or{" "}
            <a href={`${REPO_URL}/issues/new`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
              open an issue
            </a>{" "}
            with a link and we will add it.
          </p>
          <p className="mt-6">
            <Link href="/" className="font-medium text-accent hover:underline">
              ← Back to the index
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
