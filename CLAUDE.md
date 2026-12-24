# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Minimal COG is an unofficial Manifest V3 browser extension that restyles [www.carl-orff-gym.de](https://www.carl-orff-gym.de/). Plain JS and CSS, no dependencies, no `package.json`. UI text is German; code, comments and README are English. Repository: [dpan00r/minimal-cogym](https://github.com/dpan00r/minimal-cogym), downloads under [releases](https://github.com/dpan00r/minimal-cogym/releases/latest).

## Commands

```sh
node build.mjs                                        # release builds: dist/extension/ (Firefox), dist/chromium/
(cd dist/extension && zip -r ../minimal-cogym-<version>-firefox.zip .)   # package; same for dist/chromium
node dev.mjs                                          # dev build + CSS server on 127.0.0.1:5173
node --check src/content.js                           # syntax check; there are no tests or linter
```

Firefox (140+) is the target: load `dist/extension/manifest.json` via `about:debugging#/runtime/this-firefox`. The dev build uses a background service worker, so it only runs in Chromium (`chrome://extensions`, Load unpacked). Only CSS reloads live; after changing `content.js`, reload the extension. `dev.mjs` overwrites `dist/extension/`, so run `node build.mjs` again before packaging.

## Architecture

The extension is one content script (`src/content.js`) plus one stylesheet (`src/style.css`), both injected at `document_start`. It reshapes the school's existing server-rendered page in place.

- **Scope:** only `/`, `/user/login*` and `/service/vtp*` are redesigned. The stylesheet is injected on every page of the site, so every rule must be scoped under `.cog-min` (added to `<html>` by the script) or it leaks onto untouched pages.
- **Replacing the site's design:** the script disables the site's `default.*` stylesheet as the parser adds it, so `style.css` is the whole design. The site's own JavaScript keeps running (login and user menu, slick news slider, overlays, cookie banner). Keep the elements and attributes it listens on, e.g. the `<i data-type>` inside `#user`.
- **DOM rewriting:** after `DOMContentLoaded`, one function per area (`header`, `news`, `events`, `plan`, `footer`, `cookieBanner`, ...) parses the site's markup and rebuilds it. Each must tolerate its elements being absent.
- **Vertretungsplan:** `plan()` acts only when logged in. Table class `k` is the pupils' view and `l` the teachers' view, with different column orders; `X` is the notices table. Consecutive identical lessons are merged.
- **State** is in `localStorage`: `cog-theme`, and `cog-original`, which turns the redesign off apart from a button to get back.
- **Build:** `build.mjs` copies an explicit list of files, so a new source file must be added there (and to `src/manifest.json`). The dev build rewrites the manifest and swaps the static CSS for `reload.dev.js` + `background.dev.js`.

## Constraints

- The extension never reads form fields, sends nothing anywhere and contacts no third party (the font is bundled). The manifest declares `data_collection_permissions: none`.
- The cookie banner is never auto-accepted.

## Local test data

`private/` is git-ignored and holds real school login credentials in `.env`; never print or commit them. `python3 private/fetch.py` logs in to the live site and saves the pages to `private/pages/` for checking markup. Those pages can contain personal data, so keep them out of the repo.
