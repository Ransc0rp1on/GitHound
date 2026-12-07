import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GitHubApiError, getRepository } from "@/lib/github";
import { formatDate, formatNumber, timeAgo } from "@/lib/utils";
import { languageColor } from "@/lib/language-color";
import {
  StarIcon,
  ForkIcon,
  ClockIcon,
  ExternalLinkIcon,
  GitBranchIcon,
} from "@/components/icons";

// Blocking route: we read `params` and fetch the repo before streaming so that
// a missing repository returns a real 404 status (not a streamed "soft 404").
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/repo/[owner]/[name]">): Promise<Metadata> {
  const { owner, name } = await params;
  return {
    title: `${owner}/${name}`,
    description: `${owner}/${name} — repository details on GitHound`,
  };
}

export default async function RepoPage({
  params,
}: PageProps<"/repo/[owner]/[name]">) {
  const { owner, name } = await params;

  let repo;
  try {
    repo = await getRepository(owner, name);
  } catch (err) {
    if (err instanceof GitHubApiError && err.status === 404) notFound();
    throw err;
  }

  const stats = [
    { label: "Stars", value: formatNumber(repo.stargazers_count), icon: StarIcon },
    { label: "Forks", value: formatNumber(repo.forks_count), icon: ForkIcon },
    {
      label: "Open issues",
      value: formatNumber(repo.open_issues_count),
      icon: GitBranchIcon,
    },
    {
      label: "Watchers",
      value: formatNumber(repo.subscribers_count),
      icon: ClockIcon,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link
        href="/search"
        className="mb-6 inline-block text-sm text-muted-foreground transition-colors hover:text-accent"
      >
        ← Back to search
      </Link>

      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="font-mono">{owner}</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold break-all">{repo.name}</h1>
            {repo.description && (
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">
                {repo.description}
              </p>
            )}
          </div>
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex shrink-0 items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
          >
            <ExternalLinkIcon className="h-4 w-4" />
            View on GitHub
          </a>
        </div>

        {repo.topics.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {repo.topics.map((topic) => (
              <Link
                key={topic}
                href={`/search?topic=${encodeURIComponent(topic)}`}
                className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent transition-colors hover:bg-accent/20"
              >
                {topic}
              </Link>
            ))}
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-xl border border-border bg-background p-3"
            >
              <Icon className="mb-1.5 h-4 w-4 text-muted-foreground" />
              <div className="text-lg font-semibold">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          {repo.language && (
            <InfoRow label="Language">
              <span className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: languageColor(repo.language) }}
                />
                {repo.language}
              </span>
            </InfoRow>
          )}
          {repo.license && <InfoRow label="License">{repo.license.name}</InfoRow>}
          <InfoRow label="Created">{formatDate(repo.created_at)}</InfoRow>
          <InfoRow label="Last updated">{formatDate(repo.updated_at)}</InfoRow>
          <InfoRow label="Last pushed">{timeAgo(repo.pushed_at)}</InfoRow>
          <InfoRow label="Default branch">
            <code className="font-mono text-xs">{repo.default_branch}</code>
          </InfoRow>
          {repo.homepage && (
            <InfoRow label="Homepage">
              <a
                href={repo.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline-offset-2 hover:underline"
              >
                {repo.homepage}
              </a>
            </InfoRow>
          )}
        </dl>
      </div>
    </div>
  );
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border pb-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground">{children}</dd>
    </div>
  );
}
