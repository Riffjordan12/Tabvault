---
name: Songsterr search API
description: The working Songsterr search endpoint and its response shape (external, non-obvious)
---

# Songsterr search API

The working public search endpoint is:
`https://www.songsterr.com/api/songs?pattern=<query>`

**Why:** The commonly-cited `https://www.songsterr.com/a/ra/songs.json?pattern=` returns 404.
Discovered the `/api/songs` path is the one that works during this project.

**How to apply:** When proxying Songsterr search, hit `/api/songs?pattern=`. Each result has:
`songId`, `title`, `artist` (string), `hasChords`, `hasPlayer`, `tracks[]` (each with
`instrument`). Public song page URL pattern: `https://www.songsterr.com/a/wsa/<slug>-tab-s<songId>`.
