import Link from "next/link";
import { cn } from "@/lib/utils";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

interface PaginationProps {
  page: number;
  totalCount: number;
  perPage: number;
  params: Record<string, string>;
}

const MAX_RESULTS = 1000; // GitHub search API caps at 1000 results

export function Pagination({ page, totalCount, perPage, params }: PaginationProps) {
  const totalPages = Math.min(
    Math.ceil(totalCount / perPage),
    Math.ceil(MAX_RESULTS / perPage),
  );
  if (totalPages <= 1) return null;

  function href(target: number) {
    const qs = new URLSearchParams(params);
    qs.set("page", String(target));
    return `/search?${qs.toString()}`;
  }

  const pageNumbers: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);
  for (let i = start; i <= end; i++) pageNumbers.push(i);

  return (
    <nav className="flex items-center justify-center gap-1.5">
      {page > 1 && (
        <Link
          href={href(page - 1)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground"
          aria-label="Previous page"
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </Link>
      )}

      {pageNumbers.map((n) => (
        <Link
          key={n}
          href={href(n)}
          className={cn(
            "flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm transition-colors",
            n === page
              ? "border-accent bg-accent font-medium text-accent-foreground"
              : "border-border text-muted-foreground hover:border-accent/50 hover:text-foreground",
          )}
        >
          {n}
        </Link>
      ))}

      {page < totalPages && (
        <Link
          href={href(page + 1)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground"
          aria-label="Next page"
        >
          <ChevronRightIcon className="h-4 w-4" />
        </Link>
      )}
    </nav>
  );
}
