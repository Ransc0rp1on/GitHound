import { cn } from "@/lib/utils";
import { SearchIcon } from "./icons";

interface SearchBarProps {
  defaultValue?: string;
  size?: "sm" | "lg";
  autoFocus?: boolean;
  className?: string;
}

export function SearchBar({
  defaultValue = "",
  size = "lg",
  autoFocus,
  className,
}: SearchBarProps) {
  return (
    <form action="/search" method="get" className={cn("w-full", className)}>
      <div
        className={cn(
          "group flex items-center gap-3 rounded-xl border border-border bg-card transition-colors focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/20",
          size === "lg" ? "px-4 py-3.5" : "px-3 py-2",
        )}
      >
        <SearchIcon className="h-5 w-5 shrink-0 text-muted-foreground" />
        <input
          type="text"
          name="q"
          defaultValue={defaultValue}
          autoFocus={autoFocus}
          placeholder="Search security tools — e.g. subdomain enumeration, SQL injection scanner…"
          className={cn(
            "w-full bg-transparent text-foreground outline-none placeholder:text-muted-foreground",
            size === "lg" ? "text-base" : "text-sm",
          )}
          aria-label="Search repositories"
        />
        <button
          type="submit"
          className={cn(
            "shrink-0 rounded-lg bg-accent font-medium text-accent-foreground transition-opacity hover:opacity-90",
            size === "lg" ? "px-4 py-2 text-sm" : "px-3 py-1.5 text-xs",
          )}
        >
          Search
        </button>
      </div>
    </form>
  );
}
