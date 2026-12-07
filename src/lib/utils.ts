/** Join class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Format a number into a compact form: 1234 -> "1.2k", 1500000 -> "1.5m". */
export function formatNumber(value: number): string {
  if (value >= 1_000_000) {
    const v = value / 1_000_000;
    return `${v >= 100 ? Math.round(v) : v.toFixed(1)}m`;
  }
  if (value >= 1_000) {
    const v = value / 1_000;
    return `${v >= 100 ? Math.round(v) : v.toFixed(1)}k`;
  }
  return String(value);
}

/** Relative time, e.g. "3 days ago". */
export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const seconds = Math.max(0, Math.floor((now - then) / 1000));

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(days / 365);
  return `${years}y ago`;
}

/** Absolute date, e.g. "Oct 12, 2024". */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
