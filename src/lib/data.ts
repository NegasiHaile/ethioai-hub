import raw from "@/data/resources.json";
import type { Resource } from "./types";
import { popularity } from "./search";

/** Order in which languages are listed in filters and badges. */
export const LANGUAGE_ORDER = [
  "Amharic",
  "Tigrinya",
  "Afaan Oromo",
  "Somali",
  "Ge'ez",
  "Afar",
  "Sidama",
  "Wolaytta",
  "Tigre",
  "Gurage",
  "Hadiyya",
  "Kambaata",
  "Gamo",
  "Gedeo",
  "Silt'e",
  "Harari",
  "Nuer",
  "Anuak",
  "English",
];

const langRank = (l: string) => {
  const i = LANGUAGE_ORDER.indexOf(l);
  return i === -1 ? 99 : i;
};

export const resources: Resource[] = (raw as Resource[])
  .map((r) => ({
    ...r,
    languages: [...new Set(r.languages)].sort((a, b) => langRank(a) - langRank(b)),
    tasks: [...new Set(r.tasks)],
    domains: [...new Set(r.domains || [])],
  }))
  .sort((a, b) => popularity(b) - popularity(a));

export const getResource = (id: string) => resources.find((r) => r.id === id);

/** Resources sharing tasks and languages with `r`, most similar first. */
export function related(r: Resource, limit = 6): Resource[] {
  return resources
    .filter((o) => o.id !== r.id)
    .map((o) => {
      const tasks = o.tasks.filter((t) => r.tasks.includes(t)).length;
      const langs = o.languages.filter((l) => r.languages.includes(l)).length;
      return { o, s: tasks * 3 + langs * 2 + (o.modality === r.modality ? 1 : 0) + (o.type !== r.type ? 0.5 : 0) };
    })
    .filter((x) => x.s >= 4)
    .sort((a, b) => b.s - a.s || popularity(b.o) - popularity(a.o))
    .slice(0, limit)
    .map((x) => x.o);
}

export function stats() {
  const by = (t: string) => resources.filter((r) => r.type === t).length;
  const languages = new Set(resources.flatMap((r) => r.languages).filter((l) => l !== "English"));
  return {
    total: resources.length,
    datasets: by("dataset"),
    models: by("model"),
    benchmarks: by("benchmark"),
    tools: by("tool"),
    languages: languages.size,
    tasks: new Set(resources.flatMap((r) => r.tasks)).size,
  };
}
