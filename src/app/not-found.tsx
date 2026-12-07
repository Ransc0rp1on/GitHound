import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-6xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-2 text-2xl font-bold">Repository not found</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        We couldn&apos;t find that repository. It may have been renamed, deleted,
        or made private.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
      >
        Back to search
      </Link>
    </div>
  );
}
