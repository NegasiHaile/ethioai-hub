import type { Resource } from "./types";
import { absUrl, licenseUrl, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";

const TYPE_LABEL: Record<string, string> = { dataset: "dataset", model: "model", benchmark: "benchmark dataset", tool: "tool" };

export const resourceUrl = (r: Resource) => absUrl(`/r/${r.id}`);

/** Page title such as "HornASR: Amharic, Somali speech recognition benchmark dataset". */
export function resourceTitle(r: Resource): string {
  const langs = r.languages.filter((l) => l !== "English");
  const short = r.name.replace(/\s*\(.*\)$/, "") || r.name;
  const what = (n: number) =>
    [langs.length > n ? langs.slice(0, n).join(", ") + " +" + (langs.length - n) : langs.join(", "), r.tasks[0]?.toLowerCase(), TYPE_LABEL[r.type]]
      .filter(Boolean)
      .join(" ");
  // Keep titles near the ~65 characters search engines display.
  for (const n of [2, 1]) {
    const t = `${short}: ${what(n)}`;
    if (t.length <= 70) return t;
  }
  return `${short}: ${r.tasks[0] ? `${r.tasks[0].toLowerCase()} ` : ""}${TYPE_LABEL[r.type]}`;
}

const ISO_LANG: Record<string, string> = {
  Amharic: "am",
  Tigrinya: "ti",
  "Afaan Oromo": "om",
  Somali: "so",
  Afar: "aa",
  "Ge'ez": "gez",
  Sidama: "sid",
  Wolaytta: "wal",
  Tigre: "tig",
  Nuer: "nus",
  English: "en",
};

const org = { "@type": "Organization", name: SITE_NAME, url: absUrl("/") };

/** schema.org JSON-LD for one resource. Datasets use the Dataset type read by Google Dataset Search. */
export function resourceJsonLd(r: Resource) {
  const url = resourceUrl(r);
  const creators = [
    ...(r.organization ? [{ "@type": "Organization", name: r.organization }] : []),
    ...(r.authors || []).filter((a) => a !== r.organization).slice(0, 10).map((name) => ({ "@type": "Person", name })),
  ];
  const common = {
    "@id": url,
    name: r.name,
    description: r.description && r.description.length > r.summary.length ? r.description : r.summary,
    url,
    sameAs: r.links.map((l) => l.url),
    keywords: [...r.languages, ...r.tasks, ...(r.domains || []), "Ethiopian languages", "Ethiopia"],
    inLanguage: r.languages.map((l) => ISO_LANG[l]).filter(Boolean),
    ...(creators.length ? { creator: creators } : {}),
    ...(r.date ? { datePublished: r.date } : r.year ? { datePublished: String(r.year) } : {}),
    ...(r.license ? { license: licenseUrl(r.license) || r.license } : {}),
    isAccessibleForFree: true,
  };

  if (r.type === "dataset" || r.type === "benchmark") {
    return {
      "@context": "https://schema.org",
      "@type": "Dataset",
      ...common,
      ...(r.size ? { variableMeasured: r.size } : {}),
      ...(r.hf_id || r.github_repo ? { identifier: r.hf_id || r.github_repo } : {}),
      includedInDataCatalog: { "@type": "DataCatalog", name: SITE_NAME, url: absUrl("/") },
      distribution: r.links
        .filter((l) => l.kind !== "paper")
        .slice(0, 3)
        .map((l) => ({ "@type": "DataDownload", contentUrl: l.url, encodingFormat: "text/html", name: l.label })),
    };
  }
  return {
    "@context": "https://schema.org",
    "@type": r.type === "tool" ? "SoftwareSourceCode" : "SoftwareApplication",
    ...common,
    applicationCategory: r.type === "model" ? "Machine learning model" : "Developer tool",
    ...(r.github_repo ? { codeRepository: `https://github.com/${r.github_repo}` } : {}),
    ...(r.type === "model" ? { operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } } : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })),
  };
}

/** Site-wide JSON-LD for the home page: the site, its search box, and the catalogue. */
export function homeJsonLd(resources: Resource[]) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: absUrl("/"),
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${absUrl("/")}?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "DataCatalog",
      "@id": `${SITE_URL}/#catalog`,
      name: SITE_NAME,
      url: absUrl("/"),
      description: SITE_DESCRIPTION,
      publisher: org,
      keywords: ["Amharic", "Tigrinya", "Afaan Oromo", "Somali", "Ge'ez", "Ethiopian languages", "NLP", "speech", "datasets", "AI models"],
      dataset: resources
        .filter((r) => r.type === "dataset" || r.type === "benchmark")
        .map((r) => ({ "@type": "Dataset", name: r.name, url: resourceUrl(r), description: r.summary })),
    },
  ];
}

/** Renders JSON-LD safely inside a <script> tag. */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
