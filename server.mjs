import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JsonStore } from "./lib/json-store.mjs";
import {
  createSession,
  joinTeam,
  leaderboard,
  performHostAction,
  publicSession,
  submitAnswer,
  verifyHost,
  verifyTeam
} from "./lib/session-engine.mjs";
import { loyaltySession, TEAMS } from "./content/loyalty-session.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT, "public");
const PORT = Number(process.env.PORT || 4173);
const DATA_FILE = process.env.AKIDZ_DATA_FILE || path.join(ROOT, "data", "akidz-data.json");
const store = new JsonStore(DATA_FILE);

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/api/")) {
      await handleApi(request, response, url);
      return;
    }
    serveStatic(response, url.pathname);
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) console.error(error);
    sendJson(response, status, { error: error.message || "Unexpected server error." });
  }
});

async function handleApi(request, response, url) {
  const method = request.method || "GET";

  if (method === "GET" && url.pathname === "/api/bootstrap") {
    sendJson(response, 200, { content: loyaltySession, teams: TEAMS });
    return;
  }

  if (method === "GET" && url.pathname === "/api/leaderboard") {
    sendJson(response, 200, leaderboard(store.data));
    return;
  }

  if (method === "POST" && url.pathname === "/api/sessions") {
    const session = createSession(store.data);
    store.save();
    sendJson(response, 201, { roomCode: session.roomCode, hostKey: session.hostKey });
    return;
  }

  const match = url.pathname.match(/^\/api\/sessions\/(\d{6})(?:\/(join|submit|host))?$/);
  if (!match) throw statusError(404, "API route not found.");
  const [, roomCode, operation] = match;
  const session = store.data.sessions[roomCode];
  if (!session) throw statusError(404, "Room not found. Check the six-digit code.");

  if (method === "GET" && !operation) {
    const requestedAudience = url.searchParams.get("audience");
    const audience = requestedAudience === "host" || requestedAudience === "team" ? requestedAudience : "public";
    const teamId = url.searchParams.get("teamId");
    if (audience === "host") verifyHost(session, request.headers["x-host-key"]);
    if (audience === "team") verifyTeam(session, teamId, request.headers["x-team-token"]);
    sendJson(response, 200, publicSession(session, audience, teamId));
    return;
  }

  const body = await readJson(request);

  if (method === "POST" && operation === "join") {
    const joined = joinTeam(session, body.teamId, body.existingToken);
    store.save();
    sendJson(response, 200, { teamId: joined.teamId, teamToken: joined.token });
    return;
  }

  if (method === "POST" && operation === "submit") {
    const submission = submitAnswer(session, body.teamId, body.teamToken, body.activityId, body.answer);
    store.save();
    sendJson(response, 200, { submission });
    return;
  }

  if (method === "POST" && operation === "host") {
    verifyHost(session, request.headers["x-host-key"]);
    performHostAction(store.data, session, body.action, body.payload);
    store.save();
    sendJson(response, 200, publicSession(session, "host"));
    return;
  }

  throw statusError(405, "Method not allowed.");
}

function serveStatic(response, requestPath) {
  const relative = requestPath === "/" ? "index.html" : requestPath.replace(/^\//, "");
  const safePath = path.normalize(relative).replace(/^(\.\.(\/|\\|$))+/, "");
  const filePath = path.join(PUBLIC_DIR, safePath);
  if (!filePath.startsWith(PUBLIC_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    sendText(response, 404, "Not found");
    return;
  }
  const extension = path.extname(filePath).toLowerCase();
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".svg": "image/svg+xml"
  }[extension] || "application/octet-stream";
  response.writeHead(200, { "Content-Type": mime, "Cache-Control": "no-store" });
  fs.createReadStream(filePath).pipe(response);
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 100_000) throw statusError(413, "Request is too large.");
  }
  try {
    return body ? JSON.parse(body) : {};
  } catch {
    throw statusError(400, "Invalid JSON request.");
  }
}

function sendJson(response, status, value) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  response.end(JSON.stringify(value));
}

function sendText(response, status, value) {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(value);
}

function statusError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function localAddresses() {
  const addresses = [];
  try {
    for (const entries of Object.values(os.networkInterfaces())) {
      for (const entry of entries || []) {
        if (entry.family === "IPv4" && !entry.internal) addresses.push(entry.address);
      }
    }
  } catch {
    console.log("Teacher phone address could not be detected automatically. Run ipconfig to find the laptop IPv4 address.");
  }
  return [...new Set(addresses)];
}

server.listen(PORT, "0.0.0.0", () => {
  console.log("\nAKIDZ DEVICE DAY IS READY");
  console.log(`Host laptop: http://localhost:${PORT}`);
  for (const address of localAddresses()) console.log(`Teacher phones: http://${address}:${PORT}`);
  console.log("\nPhones must be on the same Wi-Fi or laptop hotspot during localhost testing.");
  console.log("Press Ctrl+C to stop.\n");
});
