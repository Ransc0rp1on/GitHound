import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Readme",
  description:
    "GitHound project documentation — why we built it, how it works, the architecture, algorithms and accuracy.",
};

export default function ReadmePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      {/* Hero */}
      <div className="mb-12">
        <Image
          src="/images/logo.png"
          alt="GitHound logo"
          width={140}
          height={94}
          priority
          className="mb-5 h-20 w-auto"
        />
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          GitHound <span className="text-accent">Readme</span>
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Discover the best open-source security tools on GitHub — searched,
          filtered and ranked by more than just stars.
        </p>
      </div>

      {/* Table of contents */}
      <nav className="mb-12 rounded-xl border border-border bg-card p-5">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Contents
        </p>
        <ol className="grid gap-2 text-sm sm:grid-cols-2">
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="text-muted-foreground transition-colors hover:text-accent"
              >
                {i + 1}. {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-12">
        <Section id="why" title="Why we built it">
          <p>
            GitHub hosts tens of millions of repositories, but finding the{" "}
            <em>right</em> one is hard. GitHub&apos;s native search finds
            repositories by keyword, but it doesn&apos;t surface the{" "}
            <strong>best-maintained, most relevant</strong> tools.
          </p>
          <p>
            For a security researcher, that friction is real. Searching for{" "}
            <em>&ldquo;subdomain enumeration&rdquo;</em> returns hundreds of
            results, but doesn&apos;t tell you which project is actively
            maintained, which has proper documentation, or which one the
            community actually trusts.
          </p>
          <p>
            Existing discovery tools — GitHub Explore, Trendshift, TopGit, OSS
            Insight, Star History and RepoScout — are useful but generic.
            GitHound&apos;s bet is a{" "}
            <strong>security-first discovery engine</strong> with transparent
            ranking signals, so pentesters and researchers can find the right
            tool faster.
          </p>
          <Callout title="The core insight">
            A repository with 50,000 stars isn&apos;t necessarily better than one
            with 500. Total stars measure popularity, not quality or momentum —
            GitHound exists to surface the difference.
          </Callout>
        </Section>

        <Section id="how" title="How we built it">
          <p>
            GitHound is a full-stack <strong>Next.js</strong> application. All
            GitHub API calls happen <strong>server-side</strong>, so the API
            token never reaches the browser and there are no CORS or
            rate-limiting issues on the client.
          </p>
          <TechStack />
        </Section>

        <Section id="architecture" title="Architecture">
          <p>
            The system follows a simple server-rendered pipeline: the browser
            talks only to the Next.js server, which proxies, caches and shapes
            GitHub&apos;s data before streaming it back.
          </p>
          <pre className="overflow-x-auto rounded-xl border border-border bg-background p-4 font-mono text-xs leading-relaxed text-muted-foreground">
{`┌────────────┐      ┌─────────────────────────────┐      ┌──────────────────────┐
│  Browser   │ ───▶ │  Next.js (App Router)        │ ───▶ │  GitHub REST API     │
│            │      │  Server Components            │      │  /search/repositories│
│  React 19  │ ◀─── │  + Suspense streaming         │ ◀─── │  /repos/{owner}/{name}│
│            │      │  + TTL cache                  │      │                      │
└────────────┘      │  + rate-limit handling        │      └──────────────────────┘
                    └─────────────────────────────┘
                         │
                         ▼
              src/lib/github.ts  (typed client)
              src/lib/search.ts  (query builder)
              src/lib/categories.ts (9 security categories)`}
          </pre>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <ArchCard
              title="Routes"
              items={[
                ["/", "Home — hero, categories, featured tools"],
                ["/search", "Search with filters + pagination"],
                ["/trending", "Rising & active repositories"],
                ["/repo/[owner]/[name]", "Repository detail"],
                ["/readme", "This documentation"],
              ]}
            />
            <ArchCard
              title="Components"
              items={[
                ["SearchBar", "Keyword input (GET form)"],
                ["FilterBar", "Client-side filter controls"],
                ["RepoCard", "Repository result card"],
                ["Pagination", "Paged navigation"],
                ["Header / icons", "Shared chrome & SVG icons"],
              ]}
            />
          </div>

          <h4 className="mt-8 text-base font-semibold">Request flow</h4>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
            <li>User submits a search or applies a filter (URL query string).</li>
            <li>
              The server component reads <code className="rounded bg-muted px-1 font-mono text-xs">searchParams</code>{" "}
              and builds a GitHub search query via <code className="rounded bg-muted px-1 font-mono text-xs">buildSearchQuery()</code>.
            </li>
            <li>
              The request hits the typed client (<code className="rounded bg-muted px-1 font-mono text-xs">searchRepositories</code>),
              which checks the TTL cache before calling GitHub.
            </li>
            <li>
              Results stream back through <code className="rounded bg-muted px-1 font-mono text-xs">&lt;Suspense&gt;</code>{" "}
              boundaries as cards, with graceful error states for rate limits.
            </li>
          </ol>
        </Section>

        <Section id="algorithms" title="Algorithms">
          <AlgoBlock
            title="Search & ranking"
            description="Free text and filters are translated into GitHub's native search qualifiers, then sorted."
          >
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Filters → qualifiers: <Code>language:</Code>, <Code>stars:&gt;=</Code>, <Code>forks:&gt;=</Code>, <Code>license:</Code>, <Code>topic:</Code>, <Code>pushed:&gt;=</Code>, <Code>archived:false</Code></li>
              <li>Sorts: best-match, stars, forks, recently-updated</li>
              <li>Categories expand to curated keyword/OR queries (e.g. OSINT → <Code>OSINT reconnaissance</Code>)</li>
            </ul>
          </AlgoBlock>

          <AlgoBlock
            title="Trending (Phase 1 — search-signal approximation)"
            description="GitHub has no public trending API, so we approximate it with time-windowed search queries."
          >
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li><strong>Rising</strong>: <Code>created:&gt;={"{last 30 days}"} stars:&gt;=20</Code> sorted by stars</li>
              <li><strong>Active</strong>: <Code>pushed:&gt;={"{last 7 days}"} stars:&gt;=500</Code> sorted by stars</li>
              <li>Phase 2 replaces this with true star-velocity from GH Archive</li>
            </ul>
          </AlgoBlock>

          <AlgoBlock
            title="Quality scoring (Phase 3 — planned)"
            description="A transparent, explainable score instead of blindly sorting by stars."
          >
            <div className="rounded-lg border border-accent/30 bg-accent/5 p-4 font-mono text-sm text-accent">
              Score = 0.25R + 0.20M + 0.15P + 0.15C + 0.15D + 0.10S
            </div>
            <dl className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              <Score term="R" name="Search relevance" />
              <Score term="M" name="Maintenance activity" />
              <Score term="P" name="Popularity & growth" />
              <Score term="C" name="Community engagement" />
              <Score term="D" name="Documentation quality" />
              <Score term="S" name="Security practices" />
            </dl>
            <p className="mt-3 text-sm text-muted-foreground">
              The score is <strong>explainable</strong> — users see why a
              repository scored 87/100. It also distinguishes{" "}
              <em>missing evidence</em> (no SECURITY.md) from{" "}
              <em>negative evidence</em> (known vulnerabilities), so a missing
              file doesn&apos;t automatically penalize a project.
            </p>
          </AlgoBlock>

          <AlgoBlock
            title="Caching & rate-limit strategy"
            description="An in-memory TTL cache smooths out GitHub's strict API limits."
          >
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Search results cached for <strong>60s</strong>; repo metadata for <strong>5 min</strong></li>
              <li>Bounded at 500 entries with oldest-entry eviction to prevent unbounded growth</li>
              <li>Rate-limit headers (<Code>x-ratelimit-*</Code>) are parsed and surfaced as friendly errors with the reset time</li>
            </ul>
          </AlgoBlock>
        </Section>

        <Section id="accuracy" title="Accuracy & data source">
          <p>
            GitHound&apos;s data comes <strong>directly from GitHub&apos;s official
            API</strong>, so every repository&apos;s stars, forks, license, topics and
            dates are accurate at query time — nothing is scraped or estimated.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <AccuracyCard
              title="Search"
              status="Exact"
              body="As accurate as GitHub's own search index, since we query it directly."
            />
            <AccuracyCard
              title="Repository metadata"
              status="Exact"
              body="Live data from GET /repos/{owner}/{name} — no staleness beyond our short cache."
            />
            <AccuracyCard
              title="Trending"
              status="Approximate"
              body="Phase 1 uses search signals, so it's a good proxy but not a true star-velocity metric."
            />
            <AccuracyCard
              title="Quality score"
              status="Planned"
              body="Will be transparent and explainable, with tunable weights — not a black box."
            />
          </div>
          <Callout title="Rate limits (unauthenticated vs token)">
            Without a token: <strong>10 search requests/min</strong> and 60
            core/hour. With a <Code>GITHUB_TOKEN</Code>:{" "}
            <strong>30 search/min</strong> and 5,000 core/hour. Caching and
            graceful error states keep the app usable in both modes.
          </Callout>
        </Section>

        <Section id="roadmap" title="Roadmap">
          <ol className="space-y-2 text-sm text-muted-foreground">
            <RoadmapItem done label="Phase 1 — search, filters, repository detail" />
            <RoadmapItem done label="Phase 1.5 — starter trending view" />
            <RoadmapItem label="Phase 2 — real star-velocity trending (GH Archive) + Postgres catalog" />
            <RoadmapItem label="Phase 3 — transparent quality scoring engine" />
            <RoadmapItem label="Phase 4 — AI natural-language & semantic search" />
            <RoadmapItem label="Phase 5 — collections, bookmarks, notifications" />
          </ol>
        </Section>

        <Section id="authors" title="Authors">
          <p className="text-sm text-muted-foreground">
            GitHound is built and maintained by:
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <AuthorCard name="Ransc0rp1on" url="https://github.com/Ransc0rp1on" />
            <AuthorCard name="V3CTARUS" url="https://github.com/V3CTARUS" />
          </div>
        </Section>
      </div>
    </div>
  );
}

const SECTIONS = [
  { id: "why", title: "Why we built it" },
  { id: "how", title: "How we built it" },
  { id: "architecture", title: "Architecture" },
  { id: "algorithms", title: "Algorithms" },
  { id: "accuracy", title: "Accuracy & data source" },
  { id: "roadmap", title: "Roadmap" },
  { id: "authors", title: "Authors" },
];

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

function TechStack() {
  const items = [
    ["Framework", "Next.js 16 (App Router)"],
    ["Language", "TypeScript"],
    ["UI", "Tailwind CSS v4"],
    ["React", "React 19"],
    ["Data", "GitHub REST API (server-side)"],
    ["Caching", "In-memory TTL cache"],
    ["Deploy", "Vercel"],
  ];
  return (
    <dl className="grid gap-2 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
      {items.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-3 text-sm">
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="font-medium text-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function ArchCard({
  title,
  items,
}: {
  title: string;
  items: [string, string][];
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
        {items.map(([name, desc]) => (
          <li key={name}>
            <code className="font-mono text-xs text-accent">{name}</code>{" "}
            <span className="text-xs">— {desc}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AlgoBlock({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Score({ term, name }: { term: string; name: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-7 w-9 items-center justify-center rounded-md bg-accent/10 font-mono text-xs font-semibold text-accent">
        {term}
      </span>
      <span>{name}</span>
    </div>
  );
}

function AccuracyCard({
  title,
  status,
  body,
}: {
  title: string;
  status: "Exact" | "Approximate" | "Planned";
  body: string;
}) {
  const color =
    status === "Exact"
      ? "bg-accent/10 text-accent"
      : status === "Approximate"
        ? "bg-yellow-500/10 text-yellow-400"
        : "bg-blue-500/10 text-blue-400";
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${color}`}>
          {status}
        </span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

function Callout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-accent/30 bg-accent/5 p-4">
      <p className="text-sm font-semibold text-accent">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded bg-muted px-1 font-mono text-xs text-foreground">
      {children}
    </code>
  );
}

function RoadmapItem({ label, done }: { label: string; done?: boolean }) {
  return (
    <li className="flex items-start gap-2">
      <span
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${
          done ? "bg-accent text-accent-foreground" : "border border-border text-transparent"
        }`}
      >
        ✓
      </span>
      <span className={done ? "text-foreground" : ""}>{label}</span>
    </li>
  );
}

function AuthorCard({ name, url }: { name: string; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-accent/50"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/10 font-mono text-sm font-semibold text-accent">
        {name[0]}
      </span>
      <div>
        <p className="text-sm font-semibold text-foreground">{name}</p>
        <p className="text-xs text-muted-foreground">@{name}</p>
      </div>
    </a>
  );
}
