<p align="center">
  <img src="public/images/logo.png" alt="GitHound logo" width="280" />
</p>

# GitHound 🐕

**Discover the best security tools on GitHub.**

GitHound is a security-focused GitHub repository discovery engine. Search, filter
and evaluate open-source pentesting, OSINT and security tooling — ranked by more
than just stars.

## Features

- 🔍 **Advanced search** — keyword + filters (language, stars, license, recently
  pushed) with GitHub's search qualifiers under the hood.
- 🗂️ **Security categories** — web pentesting, API security, cloud security,
  OSINT, red/blue team, bug bounty, malware analysis and AI security.
- 📈 **Trending** — rising and actively-maintained repositories.
- 📄 **Repository detail** — stars, forks, topics, license, activity and a direct
  link to GitHub.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4
- GitHub REST API (server-side, cached)

## Getting started

```bash
npm install
cp .env.example .env   # optionally add GITHUB_TOKEN
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### GitHub token (recommended)

Without a token you're limited to GitHub's unauthenticated rate limits
(10 search requests / minute). Add a [personal access token](https://github.com/settings/tokens)
to `.env` to raise this to 30 search requests / minute (and 5000 core requests / hour):

```
GITHUB_TOKEN=ghp_xxx
```

## Roadmap

- [x] Phase 1 — repository search, filters, repository detail
- [x] Phase 1.5 — starter trending view
- [ ] Phase 2 — real trending algorithm (star velocity via GH Archive)
- [ ] Phase 3 — transparent repository quality scoring
- [ ] Phase 4 — AI-powered natural-language search
- [ ] Phase 5 — collections, bookmarks, notifications

## Authors

- [Ransc0rp1on](https://github.com/Ransc0rp1on)
- [V3CTARUS](https://github.com/V3CTARUS)

## License

MIT
