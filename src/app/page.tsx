import Link from "next/link";
import { Suspense } from "react";
import { SearchBar } from "@/components/search-bar";
import { RepoCard, RepoCardListSkeleton } from "@/components/repo-card";
import { ErrorState } from "@/components/error-state";
import { SECURITY_CATEGORIES } from "@/lib/categories";
import { errorMessage, searchRepositories } from "@/lib/github";
import type { GitHubRepo } from "@/lib/types";
import { ArrowRightIcon } from "@/components/icons";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* Hero */}
      <section className="flex flex-col items-center py-20 text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Security-focused GitHub discovery
        </div>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          Find the right{" "}
          <span className="bg-gradient-to-r from-[#6746f9] to-[#648bf8] bg-clip-text text-transparent">
            security tools
          </span>{" "}
          on GitHub
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
          Search, filter and evaluate open-source pentesting, OSINT and
          security tooling — ranked by more than just stars.
        </p>
        <div className="mt-8 w-full max-w-2xl">
          <SearchBar autoFocus />
        </div>

        {/* Quick category chips */}
        <div className="mt-6 flex max-w-2xl flex-wrap items-center justify-center gap-2 text-sm">
          <span className="text-muted-foreground">Popular:</span>
          {["OSINT", "bug bounty automation", "subdomain enumeration", "SQL injection scanner"].map(
            (q) => (
              <Link
                key={q}
                href={`/search?q=${encodeURIComponent(q)}`}
                className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent"
              >
                {q}
              </Link>
            ),
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="py-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Browse by category</h2>
          <Link
            href="/search"
            className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-accent"
          >
            All tools <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECURITY_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/search?category=${cat.slug}`}
              className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent/50"
            >
              <span className="text-xl leading-none">{cat.emoji}</span>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-foreground group-hover:text-accent">
                  {cat.name}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured / top security tools */}
      <section className="py-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Top security tools</h2>
          <Link
            href="/search?q=security&sort=stars"
            className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-accent"
          >
            See more <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
        <Suspense fallback={<RepoCardListSkeleton count={6} />}>
          <FeaturedTools />
        </Suspense>
      </section>
    </div>
  );
}

async function FeaturedTools() {
  let items: GitHubRepo[] | null = null;
  let error: string | null = null;
  try {
    const result = await searchRepositories({
      query: "topic:security stars:>=500",
      sort: "stars",
      order: "desc",
      perPage: 6,
    });
    items = result.items;
  } catch (err) {
    error = errorMessage(err);
  }

  if (error) return <ErrorState message={error} />;
  if (!items || items.length === 0) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((repo) => (
        <RepoCard key={repo.id} repo={repo} />
      ))}
    </div>
  );
}
