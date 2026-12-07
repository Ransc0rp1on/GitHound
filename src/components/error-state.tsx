export function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card px-4 py-10 text-center">
      <p className="text-sm font-medium">Couldn&apos;t load repositories</p>
      <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
        {message}
      </p>
    </div>
  );
}
