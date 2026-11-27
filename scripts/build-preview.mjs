import fs from "node:fs";
import * as views from "../public/js/views.js";
import {
  TEAMS,
  publicContent,
  thankfulnessSession,
} from "../content/thankfulness-session.mjs";
import {
  createSession,
  performHostAction,
  publicSession,
  leaderboard,
} from "../lib/session-engine.mjs";
const root = new URL("../", import.meta.url);
const s = createSession({ rehearsal: true });
s.roomCode = "246810";
const act = (action, payload = {}) =>
  performHostAction(s, {
    action,
    payload,
    commandId: crypto.randomUUID(),
    expectedRevision: s.revision,
  });
const snapshots = {};
const st = (view) => ({
  view,
  roomCode: s.roomCode,
  bootstrap: { teams: TEAMS, content: publicContent() },
  session: publicSession(s, view === "projector" ? "public" : view, "yellow"),
  team: { teamId: "yellow" },
  online: true,
  draft: {},
  recent: [],
});
snapshots.Home = views.home(st("home"));
snapshots["Join a room"] = views.join(st("join"));
snapshots["Choose a team"] = views.chooseTeam(st("team"));
snapshots["Host · welcome room"] = views.host(st("host"));
snapshots["Projector · welcome room"] = views.projector(st("projector"));
snapshots["Teacher guide"] = views.guide(st("guide"));
act("start");
for (let i = 0; i < thankfulnessSession.activities.length; i++) {
  act("goto", { index: i, force: true });
  const a = thankfulnessSession.activities[i];
  if (a.type !== "info") act("demo");
  if (a.manualPoints)
    for (const id of Object.keys(TEAMS))
      act("award", { teamId: id, points: 10 });
  for (const view of ["projector", "host", "team"])
    snapshots[`${i + 1}. ${a.title} · ${view}`] = views[view](st(view));
  if (a.type !== "info") {
    if (a.unityPoints) act("awardUnity");
    else act("reveal");
    snapshots[`${i + 1}. ${a.title} · reveal`] = views.projector(
      st("projector"),
    );
    act("takeaway");
    snapshots[`${i + 1}. ${a.title} · takeaway`] = views.projector(
      st("projector"),
    );
  }
}
act("complete");
snapshots["A completed story"] = views.results(st("host"), false);
snapshots["Projector · completed story"] = views.results(st("projector"), true);
snapshots["Our journey · empty"] = views.leaderboardView({
  ...st("leaderboard"),
  board: leaderboard([]),
});
for (const key of Object.keys(snapshots))
  snapshots[key] = snapshots[key].replaceAll(
    'src="/assets/',
    'src="public/assets/',
  );
const css = fs
  .readFileSync(new URL("public/styles.css", root), "utf8")
  .replace(/url\((["']?)\/assets\//g, "url($1public/assets/");
const data = JSON.stringify({ snapshots, css }).replaceAll("<", "\\u003c");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Akidz · Thankfulness visual preview</title><style>body{margin:0;font:14px system-ui;background:#eae6da;color:#183e43}header{padding:16px 22px;background:#fff8ec;display:flex;gap:16px;align-items:center;flex-wrap:wrap;border-bottom:1px solid #cbc5b7}h1{font-size:17px;margin:0}select{font:inherit;padding:8px;border-radius:6px;max-width:95vw}p{font-size:12px;margin:0;padding:12px 22px}#canvas{overflow:auto;padding:0 20px 24px}iframe{display:block;margin:0 auto;background:#fff8ec;border:1px solid #c8c4b8;box-shadow:0 5px 20px #172d3615}a{color:inherit}</style></head><body><header><h1>AKIDZ · Thankfulness preview</h1><label>Screen <select id="screen"></select></label><label>Size <select id="size"><option value="1440,900">Desktop · 1440 × 900</option><option value="1280,720">Projector · 1280 × 720</option><option value="1920,1080">Projector · 1920 × 1080</option><option value="390,844">Phone · 390 × 844</option><option value="320,740">Small phone · 320 × 740</option></select></label></header><p>Offline visual preview from the actual app views, with sample responses. Choose a screen above. Session controls are inactive here; run <strong>npm start</strong> for the working application. Keep this file beside the public folder.</p><div id="canvas"><iframe title="Selected Akidz screen" id="preview" sandbox="allow-same-origin"></iframe></div><script>const data=${data};const select=document.querySelector('#screen');for(const key of Object.keys(data.snapshots)){const o=document.createElement('option');o.textContent=key;select.append(o);}function show(){const [w,h]=document.querySelector('#size').value.split(',');const f=document.querySelector('#preview');f.width=w;f.height=h;f.srcdoc='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+data.css+'</style></head><body>'+data.snapshots[select.value]+'</body></html>';f.onload=()=>{const d=f.contentDocument;d.addEventListener('click',e=>{if(e.target.closest('a,button'))e.preventDefault();});d.addEventListener('submit',e=>e.preventDefault());};}select.onchange=show;document.querySelector('#size').onchange=show;show();</script></body></html>`;
fs.writeFileSync(new URL("PREVIEW.html", root), html);
console.log(`Built offline preview: ${Object.keys(snapshots).length} screens.`);
