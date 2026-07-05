# Unearth Search — PRD

## Original Problem Statement
Build a search engine that filters out ads, paid search indexing and shows the deep, buried info of the internet that popular search engines censor.

## User Choices (Feb 2026)
- Backend: Meta-search across DuckDuckGo, Wikipedia, Reddit, Hacker News, arXiv, Archive.org + AI synthesis (Claude Sonnet 4.6 via Emergent LLM Key)
- Priority sources: Archive.org/Wayback, Reddit, HN, arXiv, Wikipedia, DDG
- Filtering: Both blocklist + user toggles (ads, SEO farms, mainstream media, paywalled, AI-generated)
- Design: Clean minimal — Swiss/High-contrast (Chivo + IBM Plex + JetBrains Mono, monochrome + accents)
- Extras: Save/bookmark, Anonymous mode, Side-by-side compare with mainstream engine

## Architecture
- **Backend** (`/app/backend/`)
  - `server.py` — FastAPI, endpoints: `/api/search`, `/api/compare`, `/api/synthesize` (SSE), `/api/bookmarks`, `/api/trending`
  - `search_sources.py` — async parallel fetchers (DDG POST, Wikipedia w/ UA, Reddit RSS, HN Algolia, arXiv, Archive.org)
  - `filters.py` — blocklists for ad networks (16), SEO farms (16), mainstream media (22), paywalled (11), AI-farm (7)
- **Frontend** (`/app/frontend/src/`)
  - `pages/Landing.jsx` — hero + example queries + feature stats
  - `pages/SearchPage.jsx` — 3-col: Filters | Results | Synthesis + Transparency; compare mode swaps right panel
  - `pages/Bookmarks.jsx` — saved-searches vault
  - `components/FilterSidebar`, `ResultCard`, `SynthesisPanel`, `FilteredPanel`, `TopBar`

## What's Implemented (2026-02-05)
- Parallel meta-search across 6 sources, sub-4s response
- Client-side + server-side filter toggles with live block counts
- Transparency panel showing exactly what was blocked and why
- Streaming Claude Sonnet 4.6 AI synthesis (SSE)
- Side-by-side mainstream vs. Unearth compare mode with visible AD label
- Anonymous mode (no query logging when on)
- Bookmarks vault (create/list/delete)
- Source filter chips with per-source counts

## Personas
- Truth-seeker researcher tired of algorithmic censorship
- Journalist looking beyond mainstream media
- Independent thinker who values raw, unfiltered sources

## Backlog (P0/P1/P2)
- P1: Query history export / import
- P1: Add more deep sources (Substack, Ghost blogs, Nostr, IPFS-hosted archives)
- P2: User-editable blocklist (add your own censored domains)
- P2: Browser extension / new-tab replacement
- P2: Full-text search over saved bookmarks
- P2: Result caching layer (Redis) for repeated queries
- P2: Share filtered search links with encoded filter state
