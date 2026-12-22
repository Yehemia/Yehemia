# Profile README generator

Generates the root `README.md` and every animated SVG card it embeds. Runs daily through
`.github/workflows/profile.yml`, or on demand with `workflow_dispatch`.

## Run locally

```sh
cd profile
npm ci
GH_TOKEN=<token> node src/index.mjs   # fetch live data, render cards, write ../README.md
node src/index.mjs --offline          # render from data/stats.json + cached icons
npm test
```

## Edit the content

- `data/profile.json`: identity, experience, education, `courses`, `projects`, `socials`, `skillicons`, `now`.
- `templates/README.md`: page layout. `<!-- tiles: X -->` expands to every card in group/key `X`. Edit the template, never the root `README.md`.
- `projects[]` are shown first. Private projects with a live link only need `url` (leave `repo` null).
  Recently pushed public repos then fill the grid up to `projects_auto.total`.
- `data/stats.json` is a cache of live GitHub data. The first version is sample data; the workflow replaces it on its first run.

## Palette (Creator OS)

Ink `#181A1F`, Slate `#59606B`, Paper `#F7F3EA`, Soft Yellow `#FFE39A`, Coral `#FF7A66`. Tokens live in `src/render/theme.mjs`.

## Secrets

Optional `PROFILE_TOKEN` (classic PAT with `repo` + `read:user`) includes private contribution counts.
Without it the workflow uses `github.token` (public data only).
