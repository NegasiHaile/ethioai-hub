import { resources, stats } from "./data";
import { formatRelease } from "./search";
import { resourceUrl } from "./seo";
import { absUrl, LAST_UPDATED, REPO_URL, SITE_DESCRIPTION, SITE_NAME } from "./site";
import type { Resource } from "./types";

const SECTIONS: [string, (r: Resource) => boolean][] = [
  ["Datasets", (r) => r.type === "dataset"],
  ["Benchmarks (evaluation datasets)", (r) => r.type === "benchmark"],
  ["Models", (r) => r.type === "model"],
  ["Tools", (r) => r.type === "tool"],
];

function header() {
  const s = stats();
  return `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

${SITE_NAME} is a hand-reviewed index of ${s.total} AI resources (${s.datasets} datasets, ${s.benchmarks} benchmarks, ${s.models} models, ${s.tools} tools) covering ${s.languages} Ethiopian languages. Every entry links to its original source (Hugging Face, GitHub, Zenodo, papers). Last reviewed: ${LAST_UPDATED}.

- Website: ${absUrl("/")}
- Search URL pattern: ${absUrl("/")}?q=<words>&lang=<Language>&task=<Task>&type=<dataset|model|benchmark|tool>
- Full catalogue as JSON: ${absUrl("/catalog.json")}
- Full text of every entry: ${absUrl("/llms-full.txt")}
- Source and contributions: ${REPO_URL}
`;
}

const line = (r: Resource) =>
  `- [${r.name}](${resourceUrl(r)}): ${r.summary} (${[r.languages.join(", "), r.tasks.join(", "), formatRelease(r)].filter(Boolean).join("; ")})`;

/** Short index in the llms.txt format (https://llmstxt.org). */
export function llmsTxt(): string {
  const body = SECTIONS.map(([title, test]) => `## ${title}\n\n${resources.filter(test).map(line).join("\n")}`).join("\n\n");
  return `${header()}\n${body}\n\n## Optional\n\n- [About and contribution guide](${absUrl("/about")})\n- [All resources A–Z](${absUrl("/browse")})\n`;
}

/** Every entry with all its details, for tools that want the whole index in one file. */
export function llmsFullTxt(): string {
  const entry = (r: Resource) => {
    const rows = [
      ["Type", r.type],
      ["Languages", r.languages.join(", ") + (r.multilingual ? " (part of a multilingual resource)" : "")],
      ["Tasks", r.tasks.join(", ")],
      ["Modality", r.modality],
      ["Domains", (r.domains || []).join(", ")],
      ["Organization", r.organization],
      ["Authors", (r.authors || []).join(", ")],
      ["Released", formatRelease(r, true)],
      ["License", r.license],
      ["Size", r.size],
      ["Page", resourceUrl(r)],
      ...r.links.map((l) => [l.label, l.url]),
    ].filter(([, v]) => v);
    return `## ${r.name}\n\n${r.description || r.summary}\n\n${rows.map(([k, v]) => `- ${k}: ${v}`).join("\n")}`;
  };
  return `${header()}\n${SECTIONS.map(([title, test]) => `# ${title}\n\n${resources.filter(test).map(entry).join("\n\n")}`).join("\n\n")}\n`;
}
