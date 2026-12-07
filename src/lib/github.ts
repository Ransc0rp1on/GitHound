import { io } from "next/cache";
import type {
  GitHubRepo,
  GitHubRateLimit,
  SearchRepositoriesResponse,
} from "./types";

const API_BASE = "https://api.github.com";
const API_VERSION = "2022-11-28";

function authHeaders(): Record<string, string> {
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": API_VERSION,
    "User-Agent": "GitHound",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

/** A tiny in-memory TTL cache keyed by URL. Avoids re-hitting GitHub for the
 *  same query within a short window (important given search rate limits). */
const cache = new Map<string, { expires: number; value: unknown }>();
const DEFAULT_TTL_MS = 60_000; // 1 minute for search
const REPO_TTL_MS = 5 * 60_000; // 5 minutes for a repo's metadata

function getCached<T>(key: string): T | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (entry.expires < Date.now()) {
    cache.delete(key);
    return undefined;
  }
  return entry.value as T;
}

function setCached(key: string, value: unknown, ttlMs: number) {
  // Guard against unbounded growth in long-running processes.
  if (cache.size > 500) {
    const oldest = [...cache.entries()].sort(
      (a, b) => a[1].expires - b[1].expires,
    )[0];
    if (oldest) cache.delete(oldest[0]);
  }
  cache.set(key, { expires: Date.now() + ttlMs, value });
}

export class GitHubApiError extends Error {
  status: number;
  rateLimit?: GitHubRateLimit;
  constructor(message: string, status: number, rateLimit?: GitHubRateLimit) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
    this.rateLimit = rateLimit;
  }
}

export function errorMessage(err: unknown): string {
  if (err instanceof GitHubApiError) return err.message;
  return "Something went wrong. Please try again.";
}

function parseRateLimit(res: Response): GitHubRateLimit | undefined {
  const limit = res.headers.get("x-ratelimit-limit");
  const remaining = res.headers.get("x-ratelimit-remaining");
  const reset = res.headers.get("x-ratelimit-reset");
  const used = res.headers.get("x-ratelimit-used");
  if (limit === null || remaining === null) return undefined;
  return {
    limit: Number(limit),
    remaining: Number(remaining),
    reset: reset ? Number(reset) : 0,
    used: used ? Number(used) : 0,
  };
}

async function request<T>(url: string, ttlMs: number): Promise<T> {
  // `request` is an I/O operation: mark it request-time so the cache's
  // `Date.now()` and the network fetch stay out of the prerendered shell.
  await io();

  const cached = getCached<T>(url);
  if (cached !== undefined) return cached;

  const res = await fetch(url, { headers: authHeaders() });
  const rateLimit = parseRateLimit(res);

  if (res.status === 403 && rateLimit && rateLimit.remaining === 0) {
    const resetDate = new Date(rateLimit.reset * 1000).toLocaleTimeString();
    throw new GitHubApiError(
      `GitHub API rate limit exceeded. Resets at ${resetDate}. Add a GITHUB_TOKEN to raise the limit.`,
      403,
      rateLimit,
    );
  }

  if (!res.ok) {
    let message = `GitHub API error (${res.status})`;
    try {
      const body = (await res.json()) as { message?: string };
      if (body?.message) message = body.message;
    } catch {
      // ignore JSON parse failures
    }
    throw new GitHubApiError(message, res.status, rateLimit);
  }

  const data = (await res.json()) as T;
  setCached(url, data, ttlMs);
  return data;
}

export interface SearchOptions {
  /** Raw GitHub search query (qualifiers included). */
  query: string;
  sort?: "stars" | "forks" | "updated" | "help-wanted-issues" | "best-match";
  order?: "asc" | "desc";
  perPage?: number;
  page?: number;
}

export async function searchRepositories(
  options: SearchOptions,
): Promise<SearchRepositoriesResponse> {
  const { query, sort, order, perPage = 30, page = 1 } = options;
  const params = new URLSearchParams({
    q: query,
    per_page: String(perPage),
    page: String(page),
  });
  if (sort) params.set("sort", sort);
  if (order) params.set("order", order);

  const url = `${API_BASE}/search/repositories?${params.toString()}`;
  return request<SearchRepositoriesResponse>(url, DEFAULT_TTL_MS);
}

export async function getRepository(
  owner: string,
  name: string,
): Promise<GitHubRepo> {
  const url = `${API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;
  return request<GitHubRepo>(url, REPO_TTL_MS);
}
