# Minimal COG

*Inoffizielle, ruhigere Ansicht für carl-orff-gym.de. Kein Angebot der Schule.*

A browser extension that restyles the website of the Carl-Orff-Gymnasium: less clutter, a dark mode and a readable Vertretungsplan. There is no official store listing yet, so you install it from a build.

## What it changes

- New design for the home page, the login page and the Vertretungsplan
- Light and dark theme, following your system until you pick one
- Upcoming dates grouped by month, double lessons merged into one entry
- An "Original" button in the footer brings the school's design back

It collects and sends no data. The font (Inter) is bundled.

## Install in Firefox (140 or newer)

1. Download the zip from the latest [release](../../releases/latest), or build it yourself.
2. Open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on** and pick the zip (or `dist/extension/manifest.json`).

Firefox removes temporary add-ons when it restarts, so you have to load it again.

## Build

Needs [Node.js](https://nodejs.org). There are no dependencies.

```sh
node build.mjs                                   # writes dist/extension/
cd dist/extension && zip -r ../minimal-cogym.zip .   # optional: package it
```

Chrome and Edge are untested. To try: `chrome://extensions`, enable Developer mode, **Load unpacked**, pick `dist/extension`.

## Development

`node dev.mjs` builds a dev version with live CSS reload. It uses a background service worker, so it runs in Chromium browsers, not Firefox. Reload the extension after changing `content.js`, and run `node build.mjs` again before packaging.

## Credits

[Inter](https://rsms.me/inter/) is licensed under the [SIL Open Font License](src/fonts/OFL.txt).
