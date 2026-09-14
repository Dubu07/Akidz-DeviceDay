import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleApiRequest } from "./lib/api-handler.mjs";
import { JsonStore } from "./lib/json-store.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT, "public");
const PORT = Number(process.env.PORT || 4173);
const DATA_FILE =
  process.env.AKIDZ_DATA_FILE || path.join(ROOT, "data", "akidz-data.json");
const store = new JsonStore(DATA_FILE);

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(
      request.url,
      `http://${request.headers.host || "localhost"}`,
    );
    if (url.pathname.startsWith("/api/")) {
      const webResponse = await handleApiRequest(
        await toWebRequest(request, url),
        store,
        { hostCode: process.env.HOST_CODE },
      );
      await writeWebResponse(response, webResponse);
      return;
    }
    serveStatic(response, url.pathname);
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) console.error(error);
    sendText(response, status, "Unexpected server error.");
  }
});

async function toWebRequest(request, url) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > 16000)
      throw Object.assign(new Error("Request too large"), { status: 413 });
    chunks.push(chunk);
  }
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (value !== undefined)
      headers.set(name, Array.isArray(value) ? value.join(", ") : value);
  }
  return new Request(url, {
    method: request.method || "GET",
    headers,
    body: chunks.length ? Buffer.concat(chunks) : undefined,
  });
}

async function writeWebResponse(response, webResponse) {
  const headers = Object.fromEntries(webResponse.headers);
  response.writeHead(webResponse.status, headers);
  response.end(Buffer.from(await webResponse.arrayBuffer()));
}

function serveStatic(response, requestPath) {
  const relative =
    requestPath === "/" ? "index.html" : requestPath.replace(/^\//, "");
  const safePath = path.normalize(relative).replace(/^(\.\.(\/|\\|$))+/, "");
  const filePath = path.join(PUBLIC_DIR, safePath);
  if (
    !filePath.startsWith(PUBLIC_DIR) ||
    !fs.existsSync(filePath) ||
    fs.statSync(filePath).isDirectory()
  ) {
    sendText(response, 404, "Not found");
    return;
  }
  const extension = path.extname(filePath).toLowerCase();
  const mime =
    {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".svg": "image/svg+xml",
      ".png": "image/png",
      ".webp": "image/webp",
      ".woff2": "font/woff2",
      ".json": "application/json",
    }[extension] || "application/octet-stream";
  response.writeHead(200, {
    "Content-Type": mime,
    "Cache-Control": "no-store",
  });
  fs.createReadStream(filePath).pipe(response);
}

function sendText(response, status, value) {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(value);
}

function localAddresses() {
  const addresses = [];
  try {
    for (const entries of Object.values(os.networkInterfaces())) {
      for (const entry of entries || []) {
        if (entry.family === "IPv4" && !entry.internal)
          addresses.push(entry.address);
      }
    }
  } catch {
    console.log(
      "Teacher phone address could not be detected automatically. Run ipconfig to find the laptop IPv4 address.",
    );
  }
  return [...new Set(addresses)];
}

server.listen(PORT, "0.0.0.0", () => {
  console.log("\nAKIDZ DEVICE DAY IS READY");
  console.log(`Host laptop: http://localhost:${PORT}`);
  for (const address of localAddresses())
    console.log(`Teacher phones: http://${address}:${PORT}`);
  console.log(
    "\nPhones must be on the same Wi-Fi or laptop hotspot during localhost testing.",
  );
  console.log("Press Ctrl+C to stop.\n");
});
