import * as views from "./js/views.js";
import { renderInto } from "./js/ui.js";
const app = document.querySelector("#app"),
  toast = document.querySelector("#toast");
const params = new URLSearchParams(location.search);
const st = {
  view: params.get("view") || "home",
  roomCode: (params.get("room") || "").replace(/\D/g, "").slice(0, 6),
  legacy: params.get("edition") === "legacy",
  online: true,
  busy: false,
  createOpen: false,
  session: null,
};
let stopped = false,
  requestEpoch = 0,
  heartbeatAt = 0,
  pollTimer,
  failures = 0,
  toastTimer;
const read = (key, fallback = null) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};
const hostKey = () => {
  try {
    return localStorage.getItem(`akidz-host-${st.roomCode}`);
  } catch {
    return null;
  }
};
const commandId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
const teamKey = () => `akidz-team-${st.roomCode}`;
const draftKey = (id) => `akidz-draft-${st.roomCode}-${st.team?.teamId}-${id}`;
function notice(message, error = false) {
  toast.textContent = message;
  toast.className = `toast visible ${error ? "error" : ""}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(
    () => (toast.className = "toast"),
    error ? 8000 : 4500,
  );
}
async function api(path, options = {}) {
  const ctl = new AbortController(),
    timer = setTimeout(() => ctl.abort(), 10000);
  try {
    const response = await fetch(path, {
      method: options.method || "GET",
      headers: {
        ...(options.body ? { "content-type": "application/json" } : {}),
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: ctl.signal,
    });
    const data = await response.json();
    if (!response.ok)
      throw Object.assign(new Error(data.error || "Please try again."), {
        status: response.status,
      });
    return data;
  } catch (error) {
    if (error.name === "AbortError")
      throw new Error(
        "The connection is taking longer than expected. Your draft is kept.",
      );
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
function draftFor(s) {
  const a = s.activity;
  if (!a || !st.team) return {};
  return read(draftKey(a.id), s.submissions[st.team.teamId]?.answer || {});
}
function render() {
  st.draft = st.session ? draftFor(st.session) : {};
  let html;
  if (st.error) html = views.fatal(st.error);
  else if (!st.bootstrap)
    html =
      '<div class="loading"><span class="loading-flower">✦</span><p>Opening our story…</p></div>';
  else if (st.view === "home") html = views.home(st);
  else if (st.view === "join") html = views.join(st);
  else if (st.view === "guide") html = views.guide(st);
  else if (st.view === "leaderboard")
    html = st.board
      ? views.leaderboardView(st)
      : '<div class="loading">Gathering our shared stories…</div>';
  else if (st.view === "team" && st.session && !st.team)
    html = views.chooseTeam(st);
  else if (!st.session)
    html =
      '<div class="loading"><span class="loading-flower">✦</span><p>Finding your place in the story…</p></div>';
  else
    html =
      { host: views.host, team: views.team, projector: views.projector }[
        st.view
      ]?.(st) || views.home(st);
  renderInto(app, html);
  document.body.classList.toggle("is-projector", st.view === "projector");
  if (st.session && st.view === "host") {
    document
      .querySelectorAll(
        '[data-command], [data-action="goto"], [data-action="award"], [data-action="focus"]',
      )
      .forEach((el) => {
        if (st.busy) {
          el.dataset.busyDisabled = "1";
          el.disabled = true;
        }
      });
    const qr = document.querySelector("#room-qr");
    if (qr && !qr.firstChild && window.qrcode) {
      const q = window.qrcode(0, "M");
      q.addData(`${location.origin}/?view=join&room=${st.roomCode}`);
      q.make();
      qr.innerHTML = q.createSvgTag({
        cellSize: 3,
        margin: 12,
        scalable: true,
      });
      qr.querySelector("svg")?.setAttribute(
        "aria-label",
        "Scan to join this room",
      );
    }
  }
}
async function refresh() {
  const ticket = requestEpoch;
  const headers = {};
  let audience = "";
  if (st.view === "host") {
    const key = hostKey();
    if (!key)
      throw Object.assign(
        new Error(
          "This browser has no host key for this room. Use the browser that created it, or begin a new room.",
        ),
        { status: 403 },
      );
    headers["x-host-key"] = key;
    audience = "?audience=host";
  } else if (st.view === "team" && st.team) {
    headers["x-team-token"] = st.team.teamToken;
    audience = `?audience=team&teamId=${st.team.teamId}`;
  }
  const s = await api(`/api/sessions/${st.roomCode}${audience}`, { headers });
  if (ticket !== requestEpoch) return;
  if (st.session && s.revision < st.session.revision) return;
  st.session = s;
  st.error = null;
  st.online = true;
  failures = 0;
  render();
  if (
    st.view === "team" &&
    st.team &&
    s.status !== "completed" &&
    Date.now() - heartbeatAt > 15000
  ) {
    heartbeatAt = Date.now();
    await api(`/api/sessions/${st.roomCode}/heartbeat`, {
      method: "POST",
      body: st.team,
    });
  }
}
async function poll() {
  if (stopped) return;
  try {
    await refresh();
  } catch (error) {
    if (error.status === 403 && st.view === "team") {
      localStorage.removeItem(teamKey());
      st.team = null;
      st.session = null;
      notice(error.message, true);
    } else if ([403, 404, 410].includes(error.status)) {
      st.error = error.message;
      stopped = true;
    } else {
      failures++;
      st.online = false;
      if (!st.session) st.error = error.message;
    }
    render();
  } finally {
    if (!stopped)
      pollTimer = setTimeout(
        poll,
        st.session?.status === "completed"
          ? 30000
          : Math.min(
              15000,
              failures
                ? 2000 * 2 ** failures
                : st.session?.status === "lobby"
                  ? 2500
                  : 1200,
            ),
      );
  }
}
async function command(action, payload = {}, reuse = null) {
  if (st.busy) return;
  if (
    (action === "next" || action === "goto") &&
    st.session.outstanding?.length &&
    !payload.force
  ) {
    if (!confirm(`${st.session.outstanding.join("\n")}\n\nMove on anyway?`))
      return;
    payload.force = true;
  }
  if (
    action === "complete" &&
    !payload.force &&
    !confirm(
      st.session.rehearsal
        ? "Finish this rehearsal? It will not affect the leaderboard."
        : "Finish and save this session? Scores will be locked.",
    )
  )
    return;
  const body = reuse || {
    action,
    payload,
    commandId: commandId(),
    expectedRevision: st.session.revision,
  };
  st.busy = true;
  requestEpoch++;
  render();
  let finishAnyway = false;
  try {
    const s = await api(`/api/sessions/${st.roomCode}/host`, {
      method: "POST",
      headers: { "x-host-key": hostKey() },
      body,
    });
    st.session = s;
    st.online = true;
  } catch (error) {
    if (!error.status) {
      try {
        const s = await api(`/api/sessions/${st.roomCode}/host`, {
          method: "POST",
          headers: { "x-host-key": hostKey() },
          body,
        });
        st.session = s;
        st.online = true;
        return;
      } catch (retryError) {
        error = retryError;
      }
    }
    notice(error.message, true);
    if (
      action === "complete" &&
      error.status === 409 &&
      error.message.includes("not scored") &&
      !payload.force
    ) {
      finishAnyway = confirm(
        `${error.message}\nFinish with unawarded answers worth zero?`,
      );
    }
    try {
      await refresh();
    } catch {}
  } finally {
    st.busy = false;
    render();
  }
  if (finishAnyway) await command("complete", { force: true });
}
async function createRoom(form) {
  if (st.busy) return;
  const data = new FormData(form);
  st.busy = true;
  render();
  try {
    const r = await api("/api/sessions", {
      method: "POST",
      body: {
        rehearsal: data.get("mode") === "rehearsal",
        hostCode: data.get("hostCode") || "",
      },
    });
    localStorage.setItem(`akidz-host-${r.roomCode}`, r.hostKey);
    save(
      "akidz-recent",
      [
        {
          roomCode: r.roomCode,
          rehearsal: data.get("mode") === "rehearsal",
          templateId: st.bootstrap.content.id,
        },
        ...read("akidz-recent", []),
      ].slice(0, 5),
    );
    location.assign(`/?view=host&room=${r.roomCode}`);
  } catch (error) {
    st.busy = false;
    render();
    notice(error.message, true);
  }
}
async function joinTeam(id) {
  if (st.busy) return;
  st.busy = true;
  render();
  try {
    const team = await api(`/api/sessions/${st.roomCode}/join`, {
      method: "POST",
      body: { teamId: id },
    });
    if (!save(teamKey(), team))
      throw new Error(
        "This browser cannot save the controller. Allow local storage, then ask the host to release the team and try again.",
      );
    st.team = team;
    requestEpoch++;
    await refresh();
  } catch (error) {
    notice(error.message, true);
  } finally {
    st.busy = false;
    render();
  }
}
function captureDraft(form) {
  const answer = Object.fromEntries(new FormData(form));
  if (!save(draftKey(form.dataset.activity), answer))
    notice(
      "Draft storage is unavailable in this browser. Keep this page open until your answer is received.",
      true,
    );
  return answer;
}
async function submit(form) {
  if (st.busy) return;
  const body = {
    ...st.team,
    activityId: form.dataset.activity,
    epoch: Number(form.dataset.epoch),
    answer: captureDraft(form),
  };
  st.busy = true;
  requestEpoch++;
  render();
  try {
    await api(`/api/sessions/${st.roomCode}/submit`, { method: "POST", body });
    notice("✓ Your team’s idea has arrived.");
    await refresh();
  } catch (error) {
    notice(error.message, true);
    try {
      await refresh();
    } catch {
      st.online = false;
    }
  } finally {
    st.busy = false;
    render();
  }
}
function downloadRecap() {
  const s = st.session;
  const text = `AKIDZ — ${s.content.theme.toUpperCase()}\n${s.rehearsal ? "REHEARSAL — not saved to leaderboard" : "SESSION COMPLETE"}\nRoom ${s.roomCode}\n${new Date(s.completedAt).toLocaleString()}\n\n${s.content.bigIdea}\n\nTEAM POINTS\n${Object.entries(
    s.scores,
  )
    .map(([id, n]) => `${st.bootstrap.teams[id].name}: ${n}`)
    .join("\n")}\n\nOUR GRATITUDE CODE\n${
    Object.entries(s.codeLines)
      .map(([id, v]) => `${st.bootstrap.teams[id].name}: ${v.answer.answer}`)
      .join("\n") || "Shared code not completed."
  }\n\nTHIS WEEK\nNotice one gift each day. Thank someone specifically. Choose one helpful action. Bring God your thanks and honest feelings.\n`;
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `Akidz-Thankfulness-${s.roomCode}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
document.addEventListener("input", (ev) => {
  const f = ev.target.closest("#answer-form");
  if (f) captureDraft(f);
});
document.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const f = ev.target;
  if (f.id === "create-form") createRoom(f);
  else if (f.id === "join-form") {
    const room = String(new FormData(f).get("room"));
    if (/^\d{6}$/.test(room)) location.assign(`/?view=team&room=${room}`);
  } else if (f.id === "answer-form") submit(f);
});
document.addEventListener("click", async (ev) => {
  const el = ev.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const a = el.dataset.action;
  if (a === "show-create") {
    st.createOpen = true;
    render();
    document.querySelector("#create-form input")?.focus();
  }
  if (a === "close-create") {
    st.createOpen = false;
    render();
    document.querySelector('[data-action="show-create"]')?.focus();
  }
  if (a === "reload") location.reload();
  if (a === "join-team") joinTeam(el.dataset.team);
  if (a === "host-command")
    command(el.dataset.command, el.dataset.force ? { force: true } : {});
  if (a === "goto") command("goto", { index: Number(el.dataset.index) });
  if (a === "award")
    command("award", {
      teamId: el.dataset.team,
      points: Number(el.dataset.points),
    });
  if (a === "focus")
    command("focus", {
      teamId: el.dataset.team,
      page: Number(el.dataset.page),
    });
  if (
    a === "release" &&
    confirm(
      `Release ${st.bootstrap.teams[el.dataset.team].name}’s controller? Existing answers will stay.`,
    )
  )
    command("releaseTeam", { teamId: el.dataset.team });
  if (a === "unity") command("awardUnity");
  if (a === "fullscreen") {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      notice("Use your browser’s full-screen command.");
    }
  }
  if (a === "copy-join") {
    try {
      await navigator.clipboard.writeText(
        `${location.origin}/?view=join&room=${st.roomCode}`,
      );
      notice("Team invitation copied.");
    } catch {
      notice(`Teachers can enter room ${st.roomCode} on the home page.`);
    }
  }
  if (a === "download-recap") downloadRecap();
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape" && st.createOpen) {
    st.createOpen = false;
    render();
  }
  if (ev.key === "Tab" && st.createOpen) {
    const nodes = [
      ...document.querySelectorAll(
        ".create-dialog button,.create-dialog input",
      ),
    ].filter((x) => !x.disabled);
    const first = nodes[0],
      last = nodes.at(-1);
    if (ev.shiftKey && document.activeElement === first) {
      ev.preventDefault();
      last?.focus();
    } else if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault();
      first?.focus();
    }
  }
});
window.addEventListener("offline", () => {
  st.online = false;
  render();
});
window.addEventListener("pagehide", () => {
  stopped = true;
  clearTimeout(pollTimer);
});
window.addEventListener("pageshow", (ev) => {
  if (ev.persisted) location.reload();
});
async function init() {
  render();
  st.bootstrap = await api("/api/bootstrap");
  st.recent = read("akidz-recent", []).filter(
    (room) => room.templateId === st.bootstrap.content.id,
  );
  if (st.view === "leaderboard") {
    st.board = await api(
      `/api/leaderboard${st.legacy ? "?edition=legacy" : ""}`,
    );
    render();
    return;
  }
  if (["host", "team", "projector"].includes(st.view)) {
    if (!/^\d{6}$/.test(st.roomCode))
      throw new Error("Enter a valid six-digit room code.");
    st.team = st.view === "team" ? read(teamKey()) : null;
    await poll();
  } else render();
}
init().catch((error) => {
  st.error = error.message;
  render();
});
