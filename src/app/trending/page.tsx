import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { RepoCard, RepoCardListSkeleton } from "@/components/repo-card";
import { ErrorState } from "@/components/error-state";
import { errorMessage, searchRepositories } from "@/lib/github";
import type { GitHubRepo } from "@/lib/types";
import { LANGUAGE_OPTIONS } from "@/lib/search";
import { cn } from "@/lib/utils";
import { FlameIcon } from "@/components/icons";

type RawParams = Record<string, string | string[] | undefined>;

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export default function TrendingPage(props: PageProps<"/trending">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <FlameIcon className="h-6 w-6 text-accent" />
          Trending
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Rising and actively-maintained security repositories. Built on GitHub
          search signals — a real star-velocity algorithm lands in Phase 2.
        </p>
      </div>

      <Suspense fallback={<TrendingLoading />}>
        <TrendingContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

function TrendingLoading() {
  return (
    <>
      <div className="mb-8 flex gap-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-8 w-20 animate-pulse rounded-full bg-muted" />
        ))}
      </div>
      <div className="grid gap-10 lg:grid-cols-2">
        <RepoCardListSkeleton count={6} />
        <RepoCardListSkeleton count={6} />
      </div>
    </>
  );
}

async function TrendingContent({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  const sp = await searchParams;
  const lang =
    typeof sp.lang === "string" && sp.lang.length > 0 ? sp.lang : undefined;

  return (
    <>
      {/* Language filter */}
      <div className="mb-8 flex flex-wrap gap-2">
        <Link
          href="/trending"
          className={cn(
            "rounded-full border px-3 py-1 text-sm transition-colors",
            !lang
              ? "border-accent bg-accent/10 text-accent"
              : "border-border text-muted-foreground hover:text-foreground",
          )}
        >
          All languages
        </Link>
        {LANGUAGE_OPTIONS.map((l) => (
          <Link
            key={l}
            href={`/trending?lang=${encodeURIComponent(l)}`}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              lang === l
                ? "border-accent bg-accent/10 text-accent"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {l}
          </Link>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Rising this month</h2>
            <p className="text-sm text-muted-foreground">
              New repositories gaining traction.
            </p>
          </div>
          <Suspense fallback={<RepoCardListSkeleton count={6} />}>
            <RisingTools lang={lang} />
          </Suspense>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Active this week</h2>
            <p className="text-sm text-muted-foreground">
              Popular repositories pushed to recently.
            </p>
          </div>
          <Suspense fallback={<RepoCardListSkeleton count={6} />}>
            <ActiveTools lang={lang} />
          </Suspense>
        </section>
      </div>
    </>
  );
}

async function RisingTools({ lang }: { lang?: string }) {
  await io();
  let items: GitHubRepo[] | null = null;
  let error: string | null = null;
  try {
    const langQ = lang ? ` language:${lang}` : "";
    const result = await searchRepositories({
      query: `created:>=${daysAgo(30)} stars:>=20${langQ} archived:false`,
      sort: "stars",
      order: "desc",
      perPage: 10,
    });
    items = result.items;
  } catch (err) {
    error = errorMessage(err);
  }

  if (error) return <ErrorState message={error} />;
  if (!items || items.length === 0) {
    return <p className="text-sm text-muted-foreground">No repositories found.</p>;
  }
  return (
    <div className="grid gap-3">
      {items.map((repo) => (
        <RepoCard key={repo.id} repo={repo} />
      ))}
    </div>
  );
}

async function ActiveTools({ lang }: { lang?: string }) {
  await io();
  let items: GitHubRepo[] | null = null;
  let error: string | null = null;
  try {
    const langQ = lang ? ` language:${lang}` : "";
    const result = await searchRepositories({
      query: `pushed:>=${daysAgo(7)} stars:>=500${langQ} archived:false`,
      sort: "stars",
      order: "desc",
      perPage: 10,
    });
    items = result.items;
  } catch (err) {
    error = errorMessage(err);
  }

  if (error) return <ErrorState message={error} />;
  if (!items || items.length === 0) {
    return <p className="text-sm text-muted-foreground">No repositories found.</p>;
  }
  return (
    <div className="grid gap-3">
      {items.map((repo) => (
        <RepoCard key={repo.id} repo={repo} />
      ))}
    </div>
  );
}
