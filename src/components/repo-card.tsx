import Link from "next/link";
import type { GitHubRepo } from "@/lib/types";
import { cn, formatNumber, timeAgo } from "@/lib/utils";
import { languageColor } from "@/lib/language-color";
import { StarIcon, ForkIcon, ClockIcon } from "./icons";

export function RepoCard({ repo }: { repo: GitHubRepo }) {
  const [owner, name] = repo.full_name.split("/");

  return (
    <Link
      href={`/repo/${owner}/${name}`}
      className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent/50"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-foreground group-hover:text-accent">
            {repo.full_name}
          </h3>
          {repo.description && (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {repo.description}
            </p>
          )}
        </div>
        {repo.archived && (
          <span className="shrink-0 rounded-md border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
            Archived
          </span>
        )}
      </div>

      {repo.topics.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {repo.topics.slice(0, 6).map((topic) => (
            <span
              key={topic}
              className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent"
            >
              {topic}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {repo.language && (
          <span className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: languageColor(repo.language) }}
            />
            {repo.language}
          </span>
        )}
        <span className="flex items-center gap-1">
          <StarIcon className="h-3.5 w-3.5" />
          {formatNumber(repo.stargazers_count)}
        </span>
        <span className="flex items-center gap-1">
          <ForkIcon className="h-3.5 w-3.5" />
          {formatNumber(repo.forks_count)}
        </span>
        {repo.license && (
          <span className="rounded border border-border px-1.5 py-0.5 text-[11px]">
            {repo.license.spdx_id ?? repo.license.name}
          </span>
        )}
        <span className="flex items-center gap-1">
          <ClockIcon className="h-3.5 w-3.5" />
          Updated {timeAgo(repo.pushed_at)}
        </span>
      </div>
    </Link>
  );
}

export function RepoCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
      <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
      <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
      <div className="flex gap-2 pt-1">
        <div className="h-3 w-16 animate-pulse rounded bg-muted" />
        <div className="h-3 w-16 animate-pulse rounded bg-muted" />
        <div className="h-3 w-16 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

export function RepoCardListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={cn("grid gap-3")}>
      {Array.from({ length: count }).map((_, i) => (
        <RepoCardSkeleton key={i} />
      ))}
    </div>
  );
}
