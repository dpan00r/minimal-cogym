import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

import { build } from "./build.mjs";

await build({ dev: true });

createServer(async (request, response) => {
  if (request.url !== "/style.css") return response.writeHead(404).end();
  response.writeHead(200, { "content-type": "text/css", "cache-control": "no-store" });
  response.end(await readFile(new URL("src/style.css", import.meta.url)));
}).listen(5173, "127.0.0.1", () => console.log("live CSS on http://127.0.0.1:5173/style.css"));
