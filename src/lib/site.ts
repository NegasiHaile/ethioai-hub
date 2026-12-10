export const REPO_URL = "https://github.com/NegasiHaile/ethioai-hub";
export const LAST_UPDATED = "December 2026";
export const LAST_UPDATED_ISO = "2026-12-10";

/** Public address of the site, without a trailing slash. Override with NEXT_PUBLIC_SITE_URL for a custom domain. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://negasihaile.github.io/ethioai-hub").replace(/\/$/, "");
export const SITE_NAME = "EthioAI Hub";
export const SITE_TITLE = "EthioAI Hub: AI datasets and models for Ethiopian languages";
export const SITE_DESCRIPTION =
  "Find AI datasets, models and benchmarks for Amharic, Tigrinya, Afaan Oromo, Somali, Ge'ez and other Ethiopian languages: speech recognition, machine translation, LLMs, NER, sentiment, OCR and more.";

export const KEYWORDS = [
  "Ethiopian AI",
  "Ethiopian NLP",
  "Amharic dataset",
  "Amharic AI model",
  "Amharic LLM",
  "Amharic speech recognition",
  "Amharic machine translation",
  "Tigrinya dataset",
  "Tigrinya NLP",
  "Afaan Oromo dataset",
  "Oromo NLP",
  "Somali dataset",
  "Ge'ez",
  "Ethiopic script OCR",
  "Horn of Africa languages",
  "African NLP",
  "low-resource languages",
];

/** Absolute URL for a path inside the site, e.g. absUrl("/r/horn-asr"). */
export const absUrl = (path = "/") => `${SITE_URL}${path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`}`;

/** Trim text to a meta-description friendly length. */
export function metaDescription(text: string, max = 158): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return t.slice(0, max - 1).replace(/[\s,;:.]+\S*$/, "") + "…";
}

/** Canonical licence URLs for common SPDX ids (used in structured data). */
export function licenseUrl(license?: string | null): string | undefined {
  if (!license) return undefined;
  const l = license.toLowerCase();
  const cc = l.match(/^cc-?(by(?:-nc)?(?:-sa|-nd)?)-?(\d\.\d)/);
  if (cc) return `https://creativecommons.org/licenses/${cc[1]}/${cc[2]}/`;
  if (l.startsWith("cc0")) return "https://creativecommons.org/publicdomain/zero/1.0/";
  const spdx: Record<string, string> = { mit: "MIT", "apache-2.0": "Apache-2.0", "gpl-3.0": "GPL-3.0", "bsd-3-clause": "BSD-3-Clause", "odc-by": "ODC-By-1.0" };
  return spdx[l] ? `https://spdx.org/licenses/${spdx[l]}.html` : undefined;
}
