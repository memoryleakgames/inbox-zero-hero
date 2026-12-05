// Plays many runs with simple bots to check the tuning: node tools/sim.js
// A bot takes `secs` per card and gets it right with probability `acc`.
const fs = require("fs"), path = require("path"), vm = require("vm");
const ctx = { window: {}, Math, console };
vm.createContext(ctx);
for (const f of ["mail.js", "game.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8"), ctx);
const G = ctx.window.IZH;
function play(secs, acc) {
  const run = new G.Run();
  let wait = 0;
  while (run.state !== "done" && run.state !== "burnout") {
    if (run.state === "idle" || run.state === "dayEnd") { run.startDay(); wait = secs; continue; }
    run.tick(0.05);
    if (run.inbox.length) {
      wait -= 0.05;
      if (wait <= 0) {
        const m = run.inbox[0];
        const a = Math.random() < acc ? m.ok[0] : ["R", "A", "S"].filter(x => m.ok.indexOf(x) < 0)[Math.floor(Math.random() * 2)] || "R";
        run.act(a); wait = secs;
      }
    } else wait = secs;
  }
  return run;
}
const bots = [[1.5, 0.98], [2, 0.95], [2.5, 0.9], [3, 0.9], [4, 0.85], [5, 0.75], [6, 0.7], [8, 0.6]];
for (const [s, a] of bots) {
  const N = 300, titles = {}; let score = 0, unread = 0, sorted = 0, burn = 0, days = 0;
  for (let i = 0; i < N; i++) {
    const r = play(s, a);
    const t = r.titleFor(); titles[t] = (titles[t] || 0) + 1;
    score += r.score; unread += r.inbox.length; sorted += r.sorted; days += r.day + 1;
    if (r.state === "burnout") burn++;
  }
  console.log(`${s}s/card acc ${a}: score ${(score/N)|0}, sorted ${(sorted/N)|0}, unread end ${(unread/N)|0}, burnout ${(burn/N*100)|0}%, days ${(days/N).toFixed(1)}`, JSON.stringify(titles));
}
