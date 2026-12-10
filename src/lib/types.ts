export type ResourceType = "dataset" | "model" | "benchmark" | "tool";
export type Modality = "text" | "speech" | "vision" | "multimodal" | "tabular";
export type LinkKind = "huggingface" | "github" | "paper" | "zenodo" | "website" | "kaggle" | "other";

export interface ResourceLink {
  label: string;
  url: string;
  kind: LinkKind;
}

export interface ResourceMetrics {
  downloads?: number;
  likes?: number;
  stars?: number;
}

/** One entry of the hub, as stored in src/data/resources.json. */
export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  summary: string;
  description?: string | null;
  languages: string[];
  multilingual?: boolean;
  modality: Modality;
  tasks: string[];
  domains?: string[];
  authors?: string[];
  organization?: string | null;
  year?: number | null;
  /** Release date (YYYY-MM-DD) when the source states one. */
  date?: string | null;
  license?: string | null;
  size?: string | null;
  links: ResourceLink[];
  hf_id?: string | null;
  github_repo?: string | null;
  featured?: boolean;
  metrics?: ResourceMetrics;
}

export type SortKey = "relevance" | "popular" | "newest" | "oldest" | "name";

export interface Filters {
  q: string;
  types: string[];
  languages: string[];
  tasks: string[];
  modalities: string[];
  licenses: string[];
  domains: string[];
  yearFrom: number | null;
  yearTo: number | null;
  ethiopiaOnly: boolean;
  hasPaper: boolean;
  sort: SortKey;
}

export const EMPTY_FILTERS: Filters = {
  q: "",
  types: [],
  languages: [],
  tasks: [],
  modalities: [],
  licenses: [],
  domains: [],
  yearFrom: null,
  yearTo: null,
  ethiopiaOnly: false,
  hasPaper: false,
  sort: "newest",
};
