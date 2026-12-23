import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export async function build({ dev = false } = {}) {
  const out = "dist/extension";
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });

  const manifest = JSON.parse(await readFile("src/manifest.json", "utf8"));
  await cp("src/content.js", `${out}/content.js`);
  await cp("src/fonts/inter.woff2", `${out}/inter.woff2`);
  await cp("src/icons", `${out}/icons`, { recursive: true });
  await cp("src/fonts/OFL.txt", `${out}/OFL.txt`);

  if (dev) {
    const [script] = manifest.content_scripts;
    delete script.css;
    script.js.push("reload.dev.js");
    manifest.name += " (dev)";
    manifest.background = { service_worker: "background.dev.js" };
    manifest.host_permissions = ["http://127.0.0.1:5173/*"];
    await cp("src/reload.dev.js", `${out}/reload.dev.js`);
    await cp("src/background.dev.js", `${out}/background.dev.js`);
  } else {
    await cp("src/style.css", `${out}/style.css`);
  }

  await writeFile(`${out}/manifest.json`, JSON.stringify(manifest, null, 2));
  console.log(`built ${out}${dev ? " (dev)" : ""}`);
  if (dev) return;

  // The same files for Chrome, Edge and other Chromium browsers, without the Firefox-only keys.
  const chromium = "dist/chromium";
  await rm(chromium, { recursive: true, force: true });
  await cp(out, chromium, { recursive: true });
  delete manifest.browser_specific_settings;
  await writeFile(`${chromium}/manifest.json`, JSON.stringify(manifest, null, 2));
  console.log(`built ${chromium}`);
}

if (import.meta.main ?? process.argv[1] === fileURLToPath(import.meta.url)) await build();
