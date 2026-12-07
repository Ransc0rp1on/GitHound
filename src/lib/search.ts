import { getCategory } from "./categories";

export interface SearchFilters {
  q?: string;
  lang?: string;
  stars?: number;
  forks?: number;
  license?: string;
  pushed?: string;
  topic?: string;
  category?: string;
}

export const SORT_OPTIONS = [
  { value: "best-match", label: "Best match" },
  { value: "stars", label: "Most stars" },
  { value: "forks", label: "Most forks" },
  { value: "updated", label: "Recently updated" },
] as const;

export const PUSHED_PRESETS = [
  { value: "", label: "Any time" },
  { value: "week", label: "Pushed in last week" },
  { value: "month", label: "Pushed in last month" },
  { value: "year", label: "Pushed in last year" },
] as const;

export const STAR_PRESETS = [
  { value: "", label: "Any stars" },
  { value: "10", label: "10+ stars" },
  { value: "100", label: "100+ stars" },
  { value: "500", label: "500+ stars" },
  { value: "1000", label: "1k+ stars" },
  { value: "5000", label: "5k+ stars" },
] as const;

export const LANGUAGE_OPTIONS = [
  "Python",
  "Go",
  "Rust",
  "JavaScript",
  "TypeScript",
  "C",
  "C++",
  "Java",
  "Ruby",
  "Shell",
  "PowerShell",
  "C#",
] as const;

export const LICENSE_OPTIONS = [
  { value: "", label: "Any license" },
  { value: "mit", label: "MIT" },
  { value: "apache-2.0", label: "Apache 2.0" },
  { value: "gpl-3.0", label: "GPL 3.0" },
  { value: "gpl-2.0", label: "GPL 2.0" },
  { value: "bsd-3-clause", label: "BSD 3-Clause" },
  { value: "bsd-2-clause", label: "BSD 2-Clause" },
  { value: "agpl-3.0", label: "AGPL 3.0" },
  { value: "unlicense", label: "Unlicense" },
] as const;

function isoDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function pushedSince(preset: string | undefined): string | null {
  switch (preset) {
    case "week":
      return isoDate(7);
    case "month":
      return isoDate(30);
    case "year":
      return isoDate(365);
    default:
      return null;
  }
}

/** Build the raw GitHub search query string from UI filters. */
export function buildSearchQuery(filters: SearchFilters): string {
  const parts: string[] = [];

  if (filters.q?.trim()) parts.push(filters.q.trim());

  if (filters.category) {
    const cat = getCategory(filters.category);
    if (cat) parts.push(`(${cat.query})`);
  }

  if (filters.lang) parts.push(`language:${filters.lang}`);
  if (filters.topic) parts.push(`topic:${filters.topic}`);
  if (filters.license) parts.push(`license:${filters.license}`);

  if (filters.stars) parts.push(`stars:>=${filters.stars}`);
  if (filters.forks) parts.push(`forks:>=${filters.forks}`);

  const pushed = pushedSince(filters.pushed);
  if (pushed) parts.push(`pushed:>=${pushed}`);

  // Discovery quality: surface only actively-archived=false repositories.
  parts.push("archived:false");

  return parts.join(" ");
}

/** Parse URL search params into typed filters (used by the search page). */
export function parseFilters(
  raw: Record<string, string | string[] | undefined>,
): SearchFilters {
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;
  const num = (v: string | undefined) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };

  return {
    q: one(raw.q)?.trim() || undefined,
    lang: one(raw.lang) || undefined,
    stars: num(one(raw.stars)),
    forks: num(one(raw.forks)),
    license: one(raw.license) || undefined,
    pushed: one(raw.pushed) || undefined,
    topic: one(raw.topic)?.trim() || undefined,
    category: one(raw.category) || undefined,
  };
}
