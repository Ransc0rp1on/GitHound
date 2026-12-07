import { Suspense } from "react";
import { SearchBar } from "@/components/search-bar";
import { FilterBar } from "@/components/filter-bar";
import { Pagination } from "@/components/pagination";
import { RepoCard, RepoCardListSkeleton } from "@/components/repo-card";
import { errorMessage, searchRepositories } from "@/lib/github";
import type { SearchRepositoriesResponse } from "@/lib/types";
import { buildSearchQuery, parseFilters } from "@/lib/search";
import { getCategory } from "@/lib/categories";

const PER_PAGE = 30;

const VALID_SORTS = ["best-match", "stars", "forks", "updated"] as const;
type ValidSort = (typeof VALID_SORTS)[number];

type RawParams = Record<string, string | string[] | undefined>;

function toStringParams(sp: RawParams): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) {
    if (typeof v === "string") out[k] = v;
    else if (Array.isArray(v) && v.length > 0) out[k] = v[0];
  }
  return out;
}

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Suspense fallback={<SearchLoading />}>
        <SearchContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

function SearchLoading() {
  return (
    <>
      <div className="mb-6 h-10 w-full max-w-2xl animate-pulse rounded-xl bg-muted" />
      <div className="mb-6 flex flex-wrap gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-9 w-28 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
      <RepoCardListSkeleton count={8} />
    </>
  );
}

async function SearchContent({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  const sp = await searchParams;
  const raw = toStringParams(sp);
  const filters = parseFilters(raw);

  const page = Math.max(1, Number(raw.page) || 1);
  const hasKeyword = Boolean(filters.q);
  const sort: ValidSort = VALID_SORTS.includes(raw.sort as ValidSort)
    ? (raw.sort as ValidSort)
    : hasKeyword
      ? "best-match"
      : "stars";
  const order = raw.order === "asc" ? "asc" : "desc";

  const query = buildSearchQuery(filters);
  const isEmpty = !query.trim();
  const category = filters.category ? getCategory(filters.category) : undefined;

  return (
    <>
      <div className="mb-6">
        <SearchBar defaultValue={filters.q ?? ""} size="sm" />
      </div>

      {category && (
        <div className="mb-4">
          <h1 className="text-xl font-semibold">
            {category.emoji} {category.name}
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {category.description}
          </p>
        </div>
      )}

      <FilterBar params={{ ...raw, sort, order }} />

      {isEmpty ? (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-lg font-medium">Search for security tools on GitHub</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Enter a keyword above, or pick a category to start exploring
            pentesting, OSINT and security tooling.
          </p>
        </div>
      ) : (
        <Suspense fallback={<RepoCardListSkeleton count={8} />}>
          <Results
            query={query}
            sort={sort}
            order={order}
            page={page}
            params={raw}
          />
        </Suspense>
      )}
    </>
  );
}

async function Results({
  query,
  sort,
  order,
  page,
  params,
}: {
  query: string;
  sort: ValidSort;
  order: "asc" | "desc";
  page: number;
  params: Record<string, string>;
}) {
  let result: SearchRepositoriesResponse | null = null;
  let error: string | null = null;
  try {
    result = await searchRepositories({
      query,
      sort: sort === "best-match" ? undefined : sort,
      order,
      perPage: PER_PAGE,
      page,
    });
  } catch (err) {
    error = errorMessage(err);
  }

  if (error) {
    return (
      <div className="mt-16 flex flex-col items-center gap-3 text-center">
        <p className="text-lg font-medium">Something went wrong</p>
        <p className="max-w-md text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="mt-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>
          <span className="font-medium text-foreground">
            {result.total_count.toLocaleString()}
          </span>{" "}
          repositories found
        </span>
        <code className="rounded bg-muted px-2 py-1 font-mono text-xs">
          {query}
        </code>
      </div>

      {result.items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-lg font-medium">No repositories matched</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Try broadening your search or removing some filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {result.items.map((repo) => (
            <RepoCard key={repo.id} repo={repo} />
          ))}
        </div>
      )}

      <div className="mt-8">
        <Pagination
          page={page}
          totalCount={result.total_count}
          perPage={PER_PAGE}
          params={params}
        />
      </div>
    </div>
  );
}
