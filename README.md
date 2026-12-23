# Minimal cogym.de

An unofficial browser extension that gives [carl-orff-gym.de](https://www.carl-orff-gym.de/), the website of the Carl-Orff-Gymnasium, a calmer view: less clutter, a dark mode and a readable Vertretungsplan. It is not provided by the school. There is no official store listing yet, so you install it from a build.

## What it changes

The changes are very minimal and clean:

- New design for the home page, the login page and the Vertretungsplan
- Light and dark theme, following your system until you pick one
- Upcoming dates grouped by month, double lessons merged into one entry
- An "Original" button in the footer brings the school's design back

It collects and sends no data. The font (Inter) is bundled.

## Install in Firefox (140 or newer)

1. Download `minimal-cogym-1.0.0-firefox.zip` from the latest [release](../../releases/latest).
2. Open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on** and pick the zip.

Firefox removes temporary add-ons when it restarts, so you have to load it again.

## Install in Chrome, Edge and other Chromium browsers

1. Download `minimal-cogym-1.0.0-chromium.zip` from the latest [release](../../releases/latest).
2. Unzip it into a folder you will keep. The browser loads the extension from there.
3. Open `chrome://extensions` (in Edge: `edge://extensions`).
4. Turn on **Developer mode**.
5. Choose **Load unpacked** and pick the unzipped folder.
6. Reload carl-orff-gym.de.

## Build

Needs [Node.js](https://nodejs.org). There are no dependencies.

```sh
node build.mjs   # writes dist/extension/ (Firefox) and dist/chromium/
(cd dist/extension && zip -r ../minimal-cogym-1.0.0-firefox.zip .)    # optional: package them
(cd dist/chromium && zip -r ../minimal-cogym-1.0.0-chromium.zip .)
```

## Development

`node dev.mjs` builds a dev version with live CSS reload. It uses a background service worker, so it runs in Chromium browsers, not Firefox. Reload the extension after changing `content.js`, and run `node build.mjs` again before packaging.

## License

[MIT](LICENSE). The bundled font has its own license, see below.

## Credits

[Inter](https://rsms.me/inter/) is licensed under the [SIL Open Font License](src/fonts/OFL.txt).
