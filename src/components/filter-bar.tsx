"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  LANGUAGE_OPTIONS,
  LICENSE_OPTIONS,
  PUSHED_PRESETS,
  SORT_OPTIONS,
  STAR_PRESETS,
} from "@/lib/search";

interface FilterBarProps {
  /** Current URL search params (as strings) for the /search route. */
  params: Record<string, string>;
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-lg border border-border bg-card px-2 text-sm text-foreground outline-none transition-colors focus:border-accent/60"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function FilterBar({ params }: FilterBarProps) {
  const router = useRouter();
  const [current, setCurrent] = useState<Record<string, string>>(params);

  function update(key: string, value: string) {
    const next = { ...current };
    if (value) next[key] = value;
    else delete next[key];
    setCurrent(next);

    const qs = new URLSearchParams(next);
    const query = qs.toString();
    router.push(`/search${query ? `?${query}` : ""}`);
  }

  function clearFilters() {
    const q = current.q;
    setCurrent(q ? { q } : {});
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  const hasFilters = Object.keys(current).some((k) => k !== "q");

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <Select
          label="Language"
          value={current.lang ?? ""}
          options={[{ value: "", label: "Any" }, ...LANGUAGE_OPTIONS.map((l) => ({ value: l, label: l }))]}
          onChange={(v) => update("lang", v)}
        />
        <Select
          label="Stars"
          value={current.stars ?? ""}
          options={STAR_PRESETS}
          onChange={(v) => update("stars", v)}
        />
        <Select
          label="License"
          value={current.license ?? ""}
          options={LICENSE_OPTIONS}
          onChange={(v) => update("license", v)}
        />
        <Select
          label="Updated"
          value={current.pushed ?? ""}
          options={PUSHED_PRESETS}
          onChange={(v) => update("pushed", v)}
        />
        <Select
          label="Sort"
          value={current.sort ?? "best-match"}
          options={SORT_OPTIONS}
          onChange={(v) => update("sort", v)}
        />
        <Select
          label="Order"
          value={current.order ?? "desc"}
          options={[
            { value: "desc", label: "Descending" },
            { value: "asc", label: "Ascending" },
          ]}
          onChange={(v) => update("order", v)}
        />
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="h-9 rounded-lg border border-border px-3 text-sm text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
