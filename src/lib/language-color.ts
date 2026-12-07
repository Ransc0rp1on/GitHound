// GitHub's language colors, subset covering common security-tool languages.
const LANGUAGE_COLORS: Record<string, string> = {
  Python: "#3572A5",
  Go: "#00ADD8",
  Rust: "#dea584",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  C: "#555555",
  "C++": "#f34b7d",
  "C#": "#178600",
  Java: "#b07219",
  Ruby: "#701516",
  Shell: "#89e051",
  PowerShell: "#012456",
  PHP: "#4F5D95",
  Perl: "#0298c3",
  Lua: "#000080",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  HTML: "#e34c26",
  Dockerfile: "#384d54",
};

export function languageColor(language: string | null | undefined): string {
  if (!language) return "#8b949e";
  return LANGUAGE_COLORS[language] ?? "#8b949e";
}
