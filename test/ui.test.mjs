import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { renderInto, responseParts } from "../public/js/ui.js";
import * as views from "../public/js/views.js";
import {
  TEAMS,
  thankfulnessSession,
  publicContent,
} from "../content/thankfulness-session.mjs";
import {
  createSession,
  publicSession,
  joinTeam,
  submitAnswer,
  TEAM_IDS,
  answerPages,
} from "../lib/session-engine.mjs";
import { act, go, answer } from "./helpers.mjs";
function setupDom(t) {
  const dom = new JSDOM('<main id="app"></main>', {
    url: "http://localhost:4173",
  });
  for (const k of ["document", "HTMLInputElement", "HTMLTextAreaElement"])
    global[k] = k === "document" ? dom.window.document : dom.window[k];
  t.after(() => {
    dom.window.close();
    for (const k of ["document", "HTMLInputElement", "HTMLTextAreaElement"])
      delete global[k];
  });
  return document.querySelector("#app");
}
function state(s, view = "host") {
  return {
    view,
    roomCode: s.roomCode,
    bootstrap: { teams: TEAMS, content: publicContent() },
    session: publicSession(s, view === "projector" ? "public" : view, "yellow"),
    team: { teamId: "yellow" },
    online: true,
    draft: {},
    recent: [],
  };
}
test("poll rendering preserves teacher textarea identity, caret, draft, and open guidance", (t) => {
  const root = setupDom(t);
  const s = createSession();
  joinTeam(s, "yellow");
  act(s, "start");
  go(s, "overlooked");
  const st = state(s, "team");
  renderInto(root, views.team(st));
  const input = root.querySelector("textarea");
  input.focus();
  input.value = "A carefully typed response";
  input.setSelectionRange(8, 8);
  st.draft = { action: input.value, words: "" };
  renderInto(root, views.team(st));
  assert.equal(root.querySelector("textarea"), input);
  assert.equal(document.activeElement, input);
  assert.equal(input.value, st.draft.action);
  assert.equal(input.selectionStart, 8);
  act(s, "open");
  st.session = publicSession(s, "team", "yellow");
  renderInto(root, views.team(st));
  assert.notEqual(root.querySelector("textarea"), input);
});
test("response rendering escapes untrusted text and projector paginates every long field", (t) => {
  const root = setupDom(t),
    s = createSession();
  const team = joinTeam(s, "yellow");
  act(s, "start");
  go(s, "overlooked");
  const body = {
    action: "<img src=x onerror=alert(1)>",
    words: "Long thoughtful response ".repeat(12),
  };
  submitAnswer(s, "yellow", team.teamToken, "overlooked", s.epoch, body);
  act(s, "reveal");
  assert.deepEqual(responseParts(body), answerPages(body));
  const st = state(s, "projector");
  renderInto(root, views.projector(st));
  assert.equal(root.querySelector("[onerror]"), null);
  assert.match(root.textContent, /<img src=x/);
});
test("all scenes and phases render for host, projector and team; control bindings are valid", (t) => {
  const root = setupDom(t),
    s = createSession({ rehearsal: true });
  act(s, "start");
  let count = 0;
  for (const a of thankfulnessSession.activities) {
    go(s, a.id);
    if (a.type !== "info") act(s, "demo");
    for (const phase of a.type === "info"
      ? ["story"]
      : ["discuss", "closed", "reveal", "takeaway"]) {
      s.phase = phase;
      for (const view of ["host", "projector", "team"]) {
        const st = state(s, view);
        renderInto(root, views[view](st));
        assert.ok(root.querySelector("h1,h2"));
        assert.ok(!root.innerHTML.includes("undefined"));
        const form = root.querySelector("#answer-form");
        if (form) {
          assert.equal(form.dataset.activity, a.id);
          assert.equal(Number(form.dataset.epoch), s.epoch);
        }
        count++;
      }
    }
  }
  assert.equal(count, 93);
});
test("host projector opens separately, QR and details survive render updates", (t) => {
  const root = setupDom(t),
    s = createSession();
  const st = state(s);
  renderInto(root, views.host(st));
  assert.equal(
    root.querySelector('a[href*="view=projector"]').target,
    "_blank",
  );
  const qr = root.querySelector("#room-qr");
  qr.innerHTML = '<svg><path d="M0 0"/></svg>';
  renderInto(root, views.host(st));
  assert.equal(root.querySelector("#room-qr"), qr);
  assert.equal(qr.querySelectorAll("svg").length, 1);
});

test("client recovers from an initial network failure and keeps a teacher draft through polling and submission", async (t) => {
  const fs = await import("node:fs");
  const os = await import("node:os");
  const path = await import("node:path");
  const { JsonStore } = await import("../lib/json-store.mjs");
  const { handleApiRequest } = await import("../lib/api-handler.mjs");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "akidz-client-"));
  const store = new JsonStore(path.join(dir, "data.json"));
  const s = createSession();
  const team = joinTeam(s, "yellow");
  act(s, "start");
  go(s, "overlooked");
  await store.create(s);
  const dom = new JSDOM('<div id="app"></div><div id="toast"></div>', {
    url: `http://localhost:4173/?view=team&room=${s.roomCode}`,
    runScripts: "outside-only",
  });
  for (const k of ["document", "HTMLInputElement", "HTMLTextAreaElement"])
    global[k] = k === "document" ? dom.window.document : dom.window[k];
  t.after(() => {
    dom.window.close();
    fs.rmSync(dir, { recursive: true, force: true });
    for (const k of ["document", "HTMLInputElement", "HTMLTextAreaElement"])
      delete global[k];
  });
  dom.window.localStorage.setItem(
    `akidz-team-${s.roomCode}`,
    JSON.stringify(team),
  );
  let failOnce = true,
    nextPoll;
  dom.window.fetch = async (url, options = {}) => {
    if (failOnce && String(url).includes("/api/sessions/")) {
      failOnce = false;
      throw new Error("Temporary network failure");
    }
    return handleApiRequest(
      new Request(new URL(url, dom.window.location.href), options),
      store,
    );
  };
  dom.window.AbortController = AbortController;
  const setTimer = dom.window.setTimeout.bind(dom.window);
  dom.window.setTimeout = (callback, ms) => {
    if ([1200, 2500, 4000].includes(ms)) {
      nextPoll = callback;
      return 0;
    }
    return setTimer(callback, ms);
  };
  dom.window.views = views;
  dom.window.renderInto = renderInto;
  const source = fs
    .readFileSync(new URL("../public/app.js", import.meta.url), "utf8")
    .replace(/^import .*;\n/gm, "");
  dom.window.eval(source);
  const until = async (fn) => {
    for (let i = 0; i < 80; i++) {
      if (fn()) return;
      await new Promise((r) => setTimeout(r, 10));
    }
    assert.fail("Client did not reach expected state");
  };
  await until(() => document.querySelector(".error-main") && nextPoll);
  await nextPoll();
  assert.equal(document.querySelector(".error-main"), null);
  const form = document.querySelector("#answer-form");
  const input = form.querySelector('[name="action"]');
  const words = form.querySelector('[name="words"]');
  input.focus();
  input.value = "Offer to help tidy the tables.";
  input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  words.value = "Thank you for making this a lovely day.";
  words.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  await nextPoll();
  assert.equal(document.querySelector('[name="action"]'), input);
  assert.equal(input.value, "Offer to help tidy the tables.");
  form.dispatchEvent(
    new dom.window.Event("submit", { bubbles: true, cancelable: true }),
  );
  await until(() => document.body.textContent.includes("Answer received"));
  const stored = await store.getSession(s.roomCode);
  assert.equal(stored.submissions.overlooked.yellow.answer.action, input.value);
});
