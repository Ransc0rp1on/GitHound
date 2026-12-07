import Link from "next/link";
import { ShieldIcon } from "./icons";

const NAV = [
  { href: "/", label: "Search" },
  { href: "/trending", label: "Trending" },
  { href: "/readme", label: "Readme" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text-accent-foreground">
            <ShieldIcon className="h-4 w-4" />
          </span>
          <span className="text-[15px] tracking-tight">
            Git<span className="text-accent">Hound</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm text-muted-foreground">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-1.5 transition-colors hover:bg-muted hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Powered by GitHub
          </a>
        </div>
      </div>
    </header>
  );
}
