# Profile README Generator (Swiss Editorial Dossier)

Generates the root `README.md` and every SVG editorial sheet it embeds. Runs daily via
`.github/workflows/profile.yml`, or on demand with `workflow_dispatch`.

## Run locally

```sh
cd profile
npm ci
node src/index.mjs --offline          # render from data/stats.json + cached/custom icons
GH_TOKEN=<token> node src/index.mjs   # fetch live GitHub data, render SVGs, write ../README.md
npm test
```

## Design System

- **Concept**: Swiss Editorial Dossier with asymmetric rows (`65/35`, `40/60`, `60/40`, `50/50`, `100%`, `25%×4`), sharp frames (`radius 6/4/2px`), 1px structural hairlines, registration crosshairs, vernier ruler ticks, and numbered indices (`01–06`).
- **Palette (Creator OS)**: Ink `#181A1F`, Slate `#59606B`, Paper `#F7F3EA`, Soft Yellow `#FFE39A`, Coral `#FF7A66`. Adaptive Light & Dark neutral cards via `<picture>`.
- **Typography (OFL)**: Fraunces (display serif), Plus Jakarta Sans (UI sans), IBM Plex Mono (indices, dates, tags), subset per card as base64 WOFF2.
- **Hybrid Icons**: custom local SVGs in `assets/icons/custom/` (e.g. `antigravity`) take precedence over cached sanitized icons in `assets/icons/skillicons/`.

## Edit Content

- `data/profile.json`: identity, experience, education, `courses`, `projects` (featured private/public + `extra_repos`), `projects_auto`, `socials`, `skillicons`, `now`, `studying`.
- `templates/README.md`: editorial page order. Never edit the root `README.md` manually.
