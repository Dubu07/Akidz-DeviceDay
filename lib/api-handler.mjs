import {
  createSession,
  joinTeam,
  verifyHost,
  verifyTeam,
  performHostAction,
  submitAnswer,
  publicSession,
  leaderboard,
  httpError,
} from "./session-engine.mjs";
import { TEAMS, publicContent } from "../content/thankfulness-session.mjs";
export async function handleApiRequest(request, store, options = {}) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/")) return null;
  try {
    if (request.method === "GET" && url.pathname === "/api/bootstrap")
      return json(200, {
        teams: TEAMS,
        content: publicContent(),
        hostCodeRequired: !!options.hostCode || !!options.requireHostCode,
      });
    if (request.method === "GET" && url.pathname === "/api/leaderboard")
      return json(
        200,
        leaderboard(
          await store.results(url.searchParams.get("edition") === "legacy"),
        ),
      );
    const method = request.method;
    if (method !== "GET" && method !== "POST")
      throw httpError(405, "Method not allowed.");
    if (method === "POST") {
      const origin = request.headers.get("origin");
      if (origin && origin !== url.origin)
        throw httpError(403, "Open this page on the same website as the room.");
      if (!request.headers.get("content-type")?.includes("application/json"))
        throw httpError(415, "Send JSON.");
    }
    const match = url.pathname.match(
      /^\/api\/sessions\/(\d{6})(?:\/(join|submit|host|heartbeat))?$/,
    );
    if (url.pathname === "/api/sessions" && method === "POST") {
      await limit(request, store, "create", 12, 600);
      const body = await readJson(request);
      if (options.requireHostCode && !options.hostCode)
        throw httpError(
          503,
          "Room creation is not configured. Set the HOST_CODE Worker secret.",
        );
      if (options.hostCode && body.hostCode !== options.hostCode)
        throw httpError(403, "The facilitator code is incorrect.");
      for (let i = 0; i < 10; i++) {
        const s = createSession({ rehearsal: body.rehearsal === true });
        if (await store.create(s))
          return json(201, { roomCode: s.roomCode, hostKey: s.hostKey });
      }
      throw httpError(503, "Unable to allocate a room. Try again.");
    }
    if (!match) throw httpError(404, "API route not found.");
    const [, code, operation] = match;
    if (method === "GET" && !operation) {
      const audience = ["host", "team"].includes(
        url.searchParams.get("audience"),
      )
        ? url.searchParams.get("audience")
        : "public";
      const teamId = url.searchParams.get("teamId");
      const s = await store.getSession(code);
      if (audience === "host") verifyHost(s, request.headers.get("x-host-key"));
      if (audience === "team")
        verifyTeam(s, teamId, request.headers.get("x-team-token"));
      return json(200, publicSession(s, audience, teamId));
    }
    if (method !== "POST" || !operation)
      throw httpError(405, "Method not allowed.");
    if (operation === "join")
      await limit(request, store, `join:${code}`, 30, 60);
    const b = await readJson(request);
    const result = await store.updateSession(code, (s) => {
      if (operation === "join") return joinTeam(s, b.teamId, b.existingToken);
      if (operation === "host") {
        verifyHost(s, request.headers.get("x-host-key"));
        performHostAction(s, b);
        return publicSession(s, "host");
      }
      if (operation === "submit")
        return {
          submission: submitAnswer(
            s,
            b.teamId,
            b.teamToken,
            b.activityId,
            b.epoch,
            b.answer,
          ),
        };
      if (operation === "heartbeat") {
        verifyTeam(s, b.teamId, b.teamToken);
        if (s.status !== "completed")
          s.teams[b.teamId].lastSeenAt = new Date().toISOString();
        return { ok: true };
      }
    });
    return json(200, result);
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) console.error(error);
    return json(status, {
      error:
        status === 500
          ? "The room could not be updated. Please retry. If it persists, check the server configuration."
          : error.message,
    });
  }
}
async function limit(request, store, group, count, seconds) {
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${group}:${ip}`),
  );
  const key = Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  if (!(await store.allowAttempt(key, count, seconds)))
    throw httpError(
      429,
      "Too many attempts. Please wait a moment and try again.",
    );
}
async function readJson(request) {
  const reader = request.body?.getReader();
  let size = 0;
  const chunks = [];
  if (reader)
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16000) {
        await reader.cancel();
        throw httpError(413, "Request too large.");
      }
      chunks.push(value);
    }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  let body;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes) || "{}");
  } catch {
    throw httpError(400, "Invalid JSON.");
  }
  if (!body || Array.isArray(body) || typeof body !== "object")
    throw httpError(400, "A JSON object is required.");
  return body;
}
function json(status, value) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
