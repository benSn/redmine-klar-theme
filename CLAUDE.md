# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"Klar" is a Redmine theme (targets Redmine 7, also tested on 6.1). Core principle: **Redmine's HTML is never changed**. Redmine's own CSS stays the foundation and is selectively overridden; JavaScript only fills gaps CSS cannot, and Redmine must keep working without it.

## Commands

```bash
npm install
docker compose up -d                                       # Redmine 7.0 on http://localhost:3080 (admin / admin)
docker compose exec redmine bin/rails runner dev/seed.rb   # seed test data (once per DB)
REDMINE_VERSION=6.1 docker compose up -d                   # other Redmine version (separate DB volume; seed again)

npm run build         # src/scss → stylesheets/*.css, src/js → javascripts/theme.js
npm run watch         # build JS once, then watch SCSS
npm run reload        # build + restart Redmine + wait — required to see changes, Redmine only picks up theme assets at startup
```

There is no unit test suite or linter. Verification is done with Playwright scripts in `dev/` against the running instance (`REDMINE_URL` overrides `http://localhost:3080`). Most accept a page-name filter and `--mobile` (390 px viewport):

```bash
npm run screenshots -- issue --mobile   # pages whose name contains "issue" → dev/screenshots/mobile/
npm run check:alignment                 # icon/text and row centre lines, reports deviations > 1px with selector
npm run check:alignment -- --mobile     # also checks fixed elements don't cover the open mobile menu
npm run check:alignment -- issue --tolerance=2
npm run check:issue-list                # mobile issue list behaviour
npm run check:dialogs
npm run check:my-page-drag
npm run check:query-totals
npm run screenshots:readme              # regenerate docs/screenshots
npm run screenshots:plugins             # separate throwaway instance on port 3091 with sibling plugin repos
```

After a visual change: `npm run reload`, then take screenshots and run `check:alignment` (desktop and `--mobile`).

## Build output is committed

`stylesheets/*.css` and `javascripts/theme.js` are generated but committed so the theme installs without a build. Never edit them by hand — edit `src/scss/` / `src/js/` and run `npm run build`, then commit both source and output. Releases bump `package.json` version.

## Architecture

**SCSS entry files** (`src/scss/*.scss`, one per Redmine stylesheet). Each first imports its Redmine original (e.g. `@import url("../../application.css")`) and layers overrides on top. Redmine loads `responsive`, `context_menu`, `jstoolbar`, `dropdown` (Redmine 7+) and `gantt` (Redmine 7+) *after* `application.css`, so overrides of those areas must live in the matching entry file or the original wins. Mobile rules (`mobile/`, ≤ 899 px) are pulled in via `responsive.scss` for the same reason.

Partials under `base/`, `layout/`, `components/`, `pages/`, `mobile/` each `@use` their own dependencies (`variables`, `mixins`). Redmine 7's CSS custom properties (`--color-header-background` …) are mapped to theme tokens in `base/_typography.scss`.

**JS**: Redmine loads exactly one script from a theme, `javascripts/theme.js` (in `<head>`). `src/js/theme.js` is the esbuild entry (IIFE bundle); it imports one module per task and runs them all on `DOMContentLoaded`. New behaviour = new module in `src/js/` + call in `init()`. `claimBrandingLogo()` runs before DOM-ready so the redmine-branding plugin doesn't insert its own logo.

**Dev environment**: `docker-compose.yml` mounts only the theme folders (`stylesheets`, `fonts`, `images`, `javascripts`, `favicon`) read-only into `themes/klar/`, plus `dev/` for the seed scripts. The theme folder must be named `klar`.

## Conventions

- No hard-coded values in components: global tokens in `src/scss/variables/`, area-specific values in the `variables/` file next to the partial (e.g. `components/variables/_tablesVariables.scss`).
- Colours only via semantic tokens (`$colorTextMuted`, `$colorBorder` …); spacing as multiples of `$space`.
- `z-index` only via `$zLayers` in `src/scss/variables/_theme.scss` — add new layers there.
- Use the mixins in `src/scss/mixins/_index.scss` (`card`, `popover`, `focusRing`, `control`, `tint`, `mobile`/`phone`/`desktop` breakpoints, icon masks).
- Design rules: no all-caps text, no coloured accent borders — states via tinted surfaces and text colour. Line icons follow Tabler Icons.
- Code comments are written in German.
- `images/logo.*` is installation-specific and gitignored.
- Klar integrates with the stbt-de plugins redmine-branding, redmine-avatars, redmine-project-icons, redmine-dashboard-blocks — keep their markup in mind when styling header, avatars, project lists and My page.

## Git workflow (fork)

- `origin` = fork `benSn/redmine-klar-theme`, `upstream` = `stbt-de/redmine-klar-theme` (no push access there).
- The fork's `main` carries fork-only files (`CLAUDE.md`, `docs/agents/`) that must never reach upstream. Sync it with `git fetch upstream && git merge upstream/main`.
- PR branches always start from `upstream/main`, never from local `main`: `git fetch upstream && git switch -c <branch> upstream/main`. Push to `origin`, then `gh pr create --repo stbt-de/redmine-klar-theme --base main --head benSn:<branch>`.
- One focused change per PR; include the rebuilt `stylesheets/` / `javascripts/` output.

## Agent skills

### Issue tracker

Issues live in GitHub Issues of the fork `benSn/redmine-klar-theme` (via `gh --repo benSn/redmine-klar-theme`); PRs go to upstream `stbt-de/redmine-klar-theme`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root (created lazily). See `docs/agents/domain.md`.
