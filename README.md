<img src="assets/icon.svg" width="64" height="64" alt="">

# Stupid Random Things

A personal collection of one-off web experiments deployed together on Cloudflare Workers.

**Live Portal:** https://stupid-random-things.ryanj2921.workers.dev/

## Projects

| Project | Path | Description |
| --- | --- | --- |
| **Harry Potter — The Hogwarts Codex** | [`/harry-potter/`](https://stupid-random-things.ryanj2921.workers.dev/harry-potter/) | Living Marauder's Map, 24 custom 3D wands, FluidSynth orchestral music, 150+ entry Codex, Arcane Web-Tech Lab, Sorting Hat, Daily Prophet, and Duelling Club. |

## Repo Layout

```text
stupid-random-things/
├── home/             # Root launcher page (/)
├── projects.json     # Registry rendered by home/
├── worker/index.js   # Cloudflare Worker (canonical slash + SPA fallback)
├── wrangler.jsonc    # Workers Static Assets config
├── scripts/build.mjs # Assembles portal + built sub-projects into ./dist
└── harry-potter/     # Self-contained Vite + React + Three.js project
```

## Adding a New Idea

1. Create a new folder (e.g. `my-idea/`).
2. Configure its build output with `base: '/my-idea/'`.
3. Add an entry to `projects.json`.
4. Copy its build output into `dist/my-idea/` in `scripts/build.mjs`.
5. If it uses client-side routing, add `'/my-idea'` to `SPA_PREFIXES` in `worker/index.js`.
6. Build and run `wrangler deploy`.
