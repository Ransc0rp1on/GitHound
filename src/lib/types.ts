// GitHub REST API types (subset used by GitHound).

export interface GitHubRepo {
  id: number;
  node_id: string;
  name: string;
  full_name: string;
  owner: GitHubUser;
  private: boolean;
  html_url: string;
  description: string | null;
  fork: boolean;
  url: string;
  homepage: string | null;
  language: string | null;
  forks_count: number;
  stargazers_count: number;
  watchers_count: number;
  open_issues_count: number;
  topics: string[];
  license: { key: string; name: string; spdx_id: string } | null;
  default_branch: string;
  archived: boolean;
  disabled: boolean;
  visibility: string;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  size: number;
  subscribers_count: number;
}

export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  type: "User" | "Organization";
}

export interface SearchRepositoriesResponse {
  total_count: number;
  incomplete_results: boolean;
  items: GitHubRepo[];
}

export interface GitHubRateLimit {
  limit: number;
  remaining: number;
  reset: number; // unix seconds
  used: number;
}

export interface GitHubErrorBody {
  message: string;
  documentation_url?: string;
  errors?: { resource: string; code: string; message: string }[];
}
