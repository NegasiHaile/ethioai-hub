import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackLink from "@/components/BackLink";
import CopyCode from "@/components/CopyCode";
import ResourceCard, { TypeBadge } from "@/components/ResourceCard";
import { DownloadIcon, ExternalIcon, HeartIcon, LinkKindIcon, StarIcon } from "@/components/Icons";
import { getResource, related, resources } from "@/lib/data";
import { formatCount, formatRelease } from "@/lib/search";
import type { Resource } from "@/lib/types";
import { breadcrumbJsonLd, jsonLdString, resourceJsonLd, resourceTitle, resourceUrl } from "@/lib/seo";
import { absUrl, metaDescription, SITE_NAME } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return resources.map((r) => ({ id: r.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = getResource((await params).id);
  if (!r) return {};
  const title = resourceTitle(r);
  const description = metaDescription(r.summary);
  const url = resourceUrl(r);
  return {
    title,
    description,
    keywords: [r.name, ...r.languages, ...r.tasks, `${r.languages[0] || "Ethiopian"} ${r.type}`, "Ethiopian languages"],
    alternates: { canonical: url },
    openGraph: { type: "article", url, title, description, siteName: SITE_NAME, images: [{ url: absUrl("/og.png"), width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [absUrl("/og.png")] },
  };
}

const MODALITY: Record<string, string> = { text: "Text", speech: "Speech / audio", vision: "Images / vision", multimodal: "Multimodal", tabular: "Tabular" };

const PIPELINE: Record<string, string> = {
  "Speech Recognition": "automatic-speech-recognition",
  "Text-to-Speech": "text-to-speech",
  "Machine Translation": "translation",
  "Text Generation": "text-generation",
  "Instruction Tuning": "text-generation",
  "Language Modeling": "text-generation",
  "Fill-Mask": "fill-mask",
  "Named Entity Recognition": "token-classification",
  "Part-of-Speech Tagging": "token-classification",
  "Sentiment Analysis": "text-classification",
  "Text Classification": "text-classification",
  "Hate Speech Detection": "text-classification",
  "Topic Classification": "text-classification",
  "Question Answering": "question-answering",
  Summarization: "summarization",
  "Image Classification": "image-classification",
  "Sentence Embeddings": "feature-extraction",
};

function quickStart(r: Resource): { label: string; code: string } | null {
  if (r.hf_id) {
    const [kind, ...rest] = r.hf_id.split("/");
    const id = rest.join("/");
    if (kind === "datasets") {
      return { label: "Python · 🤗 datasets", code: `from datasets import load_dataset\n\nds = load_dataset("${id}")\nprint(ds)` };
    }
    if (r.tasks.includes("Sentence Embeddings")) {
      return { label: "Python · sentence-transformers", code: `from sentence_transformers import SentenceTransformer\n\nmodel = SentenceTransformer("${id}")\nembeddings = model.encode(["ሰላም ለዓለም"])` };
    }
    const task = r.tasks.map((t) => PIPELINE[t]).find(Boolean);
    if (task) {
      return { label: "Python · 🤗 transformers", code: `from transformers import pipeline\n\npipe = pipeline("${task}", model="${id}")` };
    }
    return { label: "Shell · Hugging Face CLI", code: `huggingface-cli download ${id}` };
  }
  if (r.github_repo) return { label: "Shell · git", code: `git clone https://github.com/${r.github_repo}.git` };
  return null;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-3 border-t border-line py-2.5 first:border-t-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="min-w-0 text-sm">{children}</dd>
    </div>
  );
}

function FilterChips({ values, param }: { values: string[]; param: string }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {values.map((v) => (
        <Link
          key={v}
          href={`/?${param}=${encodeURIComponent(v)}`}
          className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-xs hover:border-accent hover:text-accent"
          title={`Show all resources for ${v}`}
        >
          {v}
        </Link>
      ))}
    </div>
  );
}

export default async function ResourcePage({ params }: Props) {
  const r = getResource((await params).id);
  if (!r) notFound();
  const qs = quickStart(r);
  const rel = related(r);
  const m = r.metrics || {};
  const people = (r.authors || []).filter((a) => a !== r.organization);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString([
            resourceJsonLd(r),
            breadcrumbJsonLd([
              { name: SITE_NAME, url: absUrl("/") },
              { name: `${r.type[0].toUpperCase()}${r.type.slice(1)}s`, url: `${absUrl("/")}?type=${r.type}` },
              { name: r.name, url: resourceUrl(r) },
            ]),
          ]),
        }}
      />
      <BackLink />

      <header className="mt-6 border-b border-line pb-8">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={r.type} />
          {r.featured && <span className="text-xs font-medium text-accent">★ Key resource</span>}
          {r.multilingual && <span className="text-xs text-muted">· Multilingual resource that includes Ethiopian languages</span>}
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{r.name}</h1>
        {(r.organization || people.length > 0) && (
          <p className="mt-2 text-muted">
            {[r.organization, people.slice(0, 6).join(", ") + (people.length > 6 ? ", et al." : "")].filter(Boolean).join(" · ")}
          </p>
        )}
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-fg/85">{r.summary}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {r.links.map((l, i) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                i === 0 ? "bg-accent text-accent-fg hover:brightness-110" : "border border-line bg-surface hover:border-accent hover:text-accent"
              }`}
            >
              <LinkKindIcon kind={l.kind} width={15} height={15} />
              {l.label}
              <ExternalIcon width={13} height={13} className="opacity-60" />
            </a>
          ))}
        </div>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-8">
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Overview</h2>
            <div className="mt-3 max-w-prose space-y-3 leading-relaxed text-fg/85">
              {(r.description || r.summary).split(/\n\s*\n/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
          {qs && (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Quick start</h2>
              <div className="mt-3">
                <CopyCode code={qs.code} label={qs.label} />
              </div>
              {r.hf_id && /llama|gemma/i.test(r.license || "") && (
                <p className="mt-2 text-xs text-muted">This model may be gated: accept its licence on Hugging Face and log in with `huggingface-cli login` first.</p>
              )}
            </section>
          )}
        </div>

        <aside>
          <dl className="rounded-xl border border-line bg-surface px-4 py-2">
            <Row label="Type">
              <span className="capitalize">{r.type}</span>
            </Row>
            {r.languages.length > 0 && (
              <Row label="Languages">
                <FilterChips values={r.languages} param="lang" />
              </Row>
            )}
            {r.tasks.length > 0 && (
              <Row label="Tasks">
                <FilterChips values={r.tasks} param="task" />
              </Row>
            )}
            <Row label="Modality">{MODALITY[r.modality] || r.modality}</Row>
            {!!r.domains?.length && (
              <Row label="Domains">
                <FilterChips values={r.domains} param="domain" />
              </Row>
            )}
            {r.size && <Row label="Size">{r.size}</Row>}
            <Row label="Licence">{r.license || <span className="text-muted">Not stated, check the source</span>}</Row>
            {(r.date || r.year) && <Row label="Released">{formatRelease(r, true)}</Row>}
            {(m.downloads || m.likes || m.stars) && (
              <Row label="Popularity">
                <div className="flex flex-wrap gap-x-3 gap-y-1 tabular-nums">
                  {!!m.downloads && (
                    <span className="inline-flex items-center gap-1" title="Hugging Face downloads, last 30 days">
                      <DownloadIcon width={13} height={13} /> {formatCount(m.downloads)}/mo
                    </span>
                  )}
                  {!!m.likes && (
                    <span className="inline-flex items-center gap-1" title="Hugging Face likes">
                      <HeartIcon width={13} height={13} /> {formatCount(m.likes)}
                    </span>
                  )}
                  {!!m.stars && (
                    <span className="inline-flex items-center gap-1" title="GitHub stars">
                      <StarIcon width={13} height={13} /> {formatCount(m.stars)}
                    </span>
                  )}
                </div>
              </Row>
            )}
          </dl>
        </aside>
      </div>

      {rel.length > 0 && (
        <section className="mt-14">
          <h2 className="text-lg font-semibold">Related resources</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rel.map((o) => (
              <ResourceCard key={o.id} r={o} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
