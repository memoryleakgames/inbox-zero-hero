/* Inbox Zero Hero – screens, input (swipe, buttons, keys), the frame loop and sharing.
   Saved data: localStorage izh.best (best score), izh.titles (earned title ids). Sound, text size and so on are in the shared ml.settings. */
(function () {
  "use strict";
  const G = window.IZH, T = G.TUNING;
  const $ = function (id) { return document.getElementById(id); };
  const SITE_URL = "https://memoryleakgames.com/inbox-zero-hero/";
  const WORD = { R: "REPLIED", A: "ARCHIVED", S: "SNOOZED" };
  const ACCENTS = ["#FFC845", "#3DA5F4", "#FF6B57", "#7A5CFF", "#80FF84"];
  const touch = window.matchMedia && matchMedia("(pointer: coarse)").matches;

  let run = null, paused = false, last = 0, screen = "start", played = false, toastTimer = 0;
  let filed = { A: 0, R: 0 }, lastArrival = 0, lastBanner = -99, mailTimer = 0;
  let best = 0, titles = [];
  try {
    best = +(localStorage.getItem("izh.best") || 0);
    titles = JSON.parse(localStorage.getItem("izh.titles") || "[]");
  } catch (e) { /* private mode */ }
  function save() {
    try {
      localStorage.setItem("izh.best", String(best));
      localStorage.setItem("izh.titles", JSON.stringify(titles));
    } catch (e) { /* ignore */ }
  }

  // ---- Controllers, How to play and Settings (studio standard: js/input.js and js/menus.js) ----
  const input = window.ML.input.create({
    actions: {
      left: { keys: ["ArrowLeft", "KeyA"], pad: [14], axis: [0, -1], label: "Archive", touch: "Swipe left" },
      up: { keys: ["ArrowUp", "KeyW"], pad: [12], axis: [1, -1], label: "Snooze", touch: "Swipe up" },
      right: { keys: ["ArrowRight", "KeyD"], pad: [15], axis: [0, 1], label: "Reply", touch: "Swipe right" },
      confirm: { keys: ["Enter", "Space"], pad: [0], label: "Press a menu button", touch: "Tap" },
      back: { keys: ["Escape", "Backspace"], pad: [1], label: "Back in menus" },
      pause: { keys: ["Escape", "KeyP"], pad: [9], label: "Pause", touch: "Pause button" },
      help: { keys: ["KeyH", "Slash"], pad: [8], label: "How to play" },
      mute: { keys: ["KeyM"], pad: [], label: "Sound on or off", touch: "♪ button" },
    },
    onPause: pause,
    onPauseKey: pauseKey,
    onMenuBack: function () { if (paused && screen === "play") resume(); },
  });

  // ---- Screens ----
  function show(id) {
    screen = id;
    ["start", "rule", "play", "dayend", "end", "file"].forEach(function (s) { $("s-" + s).hidden = s !== id; });
    // The play screen is the HyperMail client, full screen; every other screen sits in the studio window.
    $("app").hidden = id === "play";
    const btn = document.querySelector("#s-" + id + " .btn.primary");
    if (btn && (!touch || ["keyboard", "pad"].indexOf(input.device()) >= 0)) btn.focus({ preventScroll: true });
  }

  function showStart() {
    run = null; paused = false;
    $("best-line").textContent = best ? "Best score: " + best.toLocaleString() + ". Titles earned: " + titles.length + " of 12." : "";
    show("start");
  }

  function ruleBits(d) {
    const day = G.DAYS[d];
    return { kicker: day.name + " · new rule", title: day.rule, text: day.text, ex: day.ex };
  }

  function showRule(d) {
    const b = ruleBits(d);
    $("r-kicker").textContent = b.kicker;
    $("r-title").textContent = b.title;
    $("r-text").textContent = b.text;
    $("r-ex").textContent = b.ex;
    $("r-prec").textContent = d >= 2 ? G.PRECEDENCE : "";
    $("r-go").textContent = "Start " + G.DAYS[d].name + " ▶";
    show("rule");
  }

  function newRun() {
    run = new G.Run();
    filed = { A: 0, R: 0 };
    G.sound.unlock();
    G.sound.dialup();
  }

  function startDay() {
    run.startDay();
    paused = false;
    $("pause").hidden = true;
    show("play");
    renderCard(true);
    renderList();
    hud();
    last = performance.now();
    lastArrival = 0; lastBanner = -99;
    if (run.inbox.length) gotMail();
  }

  function showDayEnd() {
    const d = run.day, s = run.days[d], day = G.DAYS[d], next = G.DAYS[d + 1];
    G.sound.dayEnd();
    $("d-kicker").textContent = day.name + " · 5:00 PM";
    $("d-title").textContent = day.end;
    $("d-stats").textContent = "You sorted " + s.sorted + " (" + s.right + " right). " +
      (s.unread ? s.unread + " unread carried over to " + next.name + "." : "Nothing carried over. Suspicious.");
    $("d-next").textContent = "Tomorrow's new rule, " + next.rule.toLowerCase() + ": " + next.text;
    $("d-go").textContent = "Start " + next.name + " ▶";
    show("dayend");
  }

  function showEnd() {
    const id = run.titleFor(), t = G.TITLES[id], burnout = run.state === "burnout";
    if (titles.indexOf(id) < 0) titles.push(id);
    const newBest = run.score > best;
    if (newBest) best = run.score;
    save();
    burnout ? G.sound.flatline() : G.sound.tada();
    $("e-kicker").textContent = burnout ? G.TEXT.burnout : G.TEXT.review + " · Fri 5:00 PM";
    $("e-title").textContent = t.name;
    $("e-line").textContent = t.line;
    const pct = Math.round(run.accuracy() * 100);
    $("e-stats").textContent = "Score " + run.score.toLocaleString() + (newBest && played ? " (new best)" : "") +
      " · " + run.sorted + " sorted · " + pct + "% right · " + run.inbox.length + " unread · best streak " + run.bestStreak;
    $("e-days").textContent = run.dayEmoji();
    $("share-btn").textContent = canShareSheet() ? "Share ▶" : "Copy result";
    $("e-status").textContent = "";
    $("e-card").removeAttribute("src");
    G.fontsReady().then(function () {
      G.drawShare($("share-card"), shareInfo(id));
      try { $("e-card").src = $("share-card").toDataURL("image/png"); } catch (e) { /* opened from disk */ }
    });
    played = true;
    show("end");
  }

  function showFile() {
    const list = $("f-list");
    list.textContent = "";
    G.TITLE_ORDER.forEach(function (id) {
      const li = document.createElement("li"), got = titles.indexOf(id) >= 0;
      li.className = got ? "got" : "";
      const b = document.createElement("b");
      b.textContent = G.TITLES[id].name;
      li.appendChild(b);
      li.appendChild(document.createTextNode(got ? G.TITLES[id].line : "Not earned yet."));
      list.appendChild(li);
    });
    $("f-note").textContent = titles.length + " of 12 earned. Nothing unlocks. It's just a file HR keeps on you.";
    $("f-back").dataset.back = screen;
    show("file");
  }

  // ---- The card ----
  function initials(name) {
    return name.replace(/\(.*\)/, "").trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join("").toUpperCase();
  }
  function accentFor(name) {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return ACCENTS[h % ACCENTS.length];
  }
  function fillAvatar(el, from) {
    el.textContent = "";
    el.style.background = "";
    if (G.isCast(from)) el.appendChild(G.spriteCanvas(from, 2));
    else { el.textContent = initials(from); el.style.background = accentFor(from); }
  }

  function badgesFor(m) {
    const out = [];
    if (m.tag === "all" || m.tag === "spawn") out.push(["all", "Reply-all · 412 people"]);
    if (m.tag === "invite") out.push(["invite", "Meeting invite"]);
    if (m.kind === "back") out.push(m.angry ? ["angry", "Snoozed · back, angrier"] : ["back", "Snoozed · back again"]);
    if (m.kind === "followup") out.push(["", "Follow-up"]);
    return out;
  }

  function renderCard(fresh) {
    const m = run && run.inbox[0], card = $("card");
    $("empty").hidden = !!m;
    card.hidden = !m;
    if (!m) return;
    card.style.transform = "";
    card.classList.remove("dragging");
    const stamp = $("c-stamp");
    stamp.className = "stamp"; stamp.textContent = "";
    fillAvatar($("c-avatar"), m.from);
    $("c-name").textContent = G.senderName(m.from);
    $("c-role").textContent = G.isCast(m.from) ? "(" + G.CAST[m.from].role + ")" : "";
    $("c-meta").textContent = G.DAYS[Math.max(0, run.day)].short + " " + m.at;
    const badges = $("c-badges");
    badges.textContent = "";
    badgesFor(m).forEach(function (b) {
      const s = document.createElement("span");
      s.className = "badge " + b[0]; s.textContent = b[1];
      badges.appendChild(s);
    });
    $("c-subj").textContent = m.subj;
    $("c-body").textContent = m.body;
    fitBody();
    if (fresh !== false) { card.classList.remove("enter"); void card.offsetWidth; card.classList.add("enter"); }
  }

  // Large and TV text: the longest messages shrink a little rather than run off the card.
  function fitBody() {
    const body = $("c-body"), c = $("card");
    body.style.fontSize = "";
    let size = parseFloat(getComputedStyle(body).fontSize);
    while (c.scrollHeight > c.clientHeight + 1 && size > 12) body.style.fontSize = (size -= 1) + "px";
  }

  // The message list: the open message first (highlighted), then what's coming.
  const LIST_ROWS = 9;
  function renderList() {
    const list = $("hm-list"), box = run ? run.inbox : [];
    list.textContent = "";
    box.slice(0, LIST_ROWS).forEach(function (m, i) {
      const li = document.createElement("li");
      li.className = i === 0 ? "sel" : "";
      const tag = badgesFor(m)[0];
      const f = document.createElement("span"); f.className = "l-from"; f.textContent = G.senderName(m.from);
      const sj = document.createElement("span"); sj.className = "l-subj";
      if (tag) { const t = document.createElement("i"); t.className = "l-tag " + tag[0]; t.textContent = tag[0] === "all" ? "ALL" : tag[0] === "invite" ? "INVITE" : tag[0] ? "BACK" : "RE"; sj.appendChild(t); }
      sj.appendChild(document.createTextNode(m.subj));
      const at = document.createElement("span"); at.className = "l-at"; at.textContent = m.at;
      li.appendChild(f); li.appendChild(sj); li.appendChild(at);
      list.appendChild(li);
    });
    if (box.length > LIST_ROWS) {
      const li = document.createElement("li");
      li.className = "more"; li.textContent = "+ " + (box.length - LIST_ROWS) + " more unread";
      list.appendChild(li);
    }
  }

  // "You've received mail!": after a quiet spell, or when an empty inbox fills.
  function gotMail() {
    lastBanner = run ? run.t : 0;
    const el = $("gotmail");
    el.hidden = false; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
    G.sound.gotMail();
    clearTimeout(mailTimer);
    mailTimer = setTimeout(function () { el.hidden = true; }, 1700);
  }

  function hud() {
    if (!run) return;
    const n = run.inbox.length, u = $("unread");
    u.textContent = n;
    u.className = "unread" + (n >= 75 ? " danger" : n >= 50 ? " warn" : "");
    const mult = run.multiplier(), mel = $("mult");
    mel.textContent = mult > 1 ? "x" + mult : "";
    mel.style.opacity = mult > 1 ? String(1 - 0.6 * Math.min(1, run.idle / T.HESITATE)) : "";
    $("hm-folder").textContent = "Inbox (" + n + ")";
    $("tb-clock").textContent = G.DAYS[Math.max(0, run.day)].short + " " + G.clock(run.t);
    $("tb-score").textContent = run.score.toLocaleString();
    let snoozed = run.morning.length;
    run.pending.forEach(function (p) { if (p.msg.kind === "back") snoozed++; });
    $("f-inbox").textContent = n;
    $("f-snoozed").textContent = snoozed;
    $("f-archive").textContent = filed.A;
    $("f-sent").textContent = filed.R;
  }

  // ---- Acting on the top card ----
  function act(a, fromDrag) {
    if (screen !== "play" || paused || !run || run.state !== "day") return;
    const res = run.act(a);
    if (!res) return;
    if (a !== "S") filed[a]++;
    flyOut(a, res, fromDrag);
    G.sound.whoosh(a);
    if (res.correct) G.sound.right(res.mult); else { G.sound.wrong(); input.rumble(undefined, 160, 0.5); toast(res.why); }
    if (res.spawned === "storm" && res.correct) toast("Reply sent to all 412 people. Brace yourself.");
    renderCard();
    renderList();
    hud();
    after();
  }

  // Animate a copy of the card leaving, stamped with what you did.
  function flyOut(a, res, fromDrag) {
    const card = $("card"), clone = card.cloneNode(true);
    clone.removeAttribute("id");
    clone.querySelectorAll("[id]").forEach(function (el) { el.removeAttribute("id"); });
    const stamp = clone.querySelector(".stamp");
    stamp.textContent = WORD[a];
    stamp.className = "stamp show " + (res.correct ? a : "no");
    clone.classList.remove("enter", "dragging");
    clone.style.transform = fromDrag || "";
    clone.style.pointerEvents = "none";
    clone.style.zIndex = 3;
    card.parentNode.appendChild(clone);
    void clone.offsetWidth;
    const out = a === "R" ? "translate(120%, 0) rotate(14deg)" : a === "A" ? "translate(-120%, 0) rotate(-14deg)" : "translate(0, -120%)";
    setTimeout(function () { clone.classList.add("fly"); clone.style.transform = out; }, 140);
    setTimeout(function () { clone.remove(); }, 420);
  }

  function toast(text) {
    const el = $("toast");
    el.textContent = text; el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2200);
  }

  // After any change: move on if the day ended or you burned out.
  function after() {
    if (!run) return;
    if (run.state === "dayEnd") showDayEnd();
    else if (run.state === "burnout" || run.state === "done") showEnd();
  }

  // ---- Swipe / drag ----
  (function () {
    const card = $("card");
    let sx = 0, sy = 0, dx = 0, dy = 0, id = null;
    function thresh() { return Math.min(90, card.offsetWidth * 0.22); }
    function dirOf() {
      const th = thresh();
      if (-dy > th && -dy > Math.abs(dx)) return "S";
      if (dx > th) return "R";
      if (dx < -th) return "A";
      return "";
    }
    card.addEventListener("pointerdown", function (e) {
      if (screen !== "play" || paused) return;
      id = e.pointerId; sx = e.clientX; sy = e.clientY; dx = dy = 0;
      card.setPointerCapture(id);
      card.classList.add("dragging");
      G.sound.unlock();
    });
    card.addEventListener("pointermove", function (e) {
      if (e.pointerId !== id) return;
      dx = e.clientX - sx; dy = Math.min(0, e.clientY - sy) + Math.max(0, e.clientY - sy) * 0.3;
      card.style.transform = "translate(" + dx + "px," + dy + "px) rotate(" + (dx / 18) + "deg)";
      const d = dirOf(), stamp = $("c-stamp");
      stamp.textContent = d ? WORD[d] : "";
      stamp.className = "stamp" + (d ? " show " + d : "");
      stamp.style.opacity = d ? "0.6" : "";
    });
    function end(e) {
      if (e.pointerId !== id) return;
      id = null;
      const d = dirOf(), tf = card.style.transform;
      $("c-stamp").style.opacity = "";
      card.classList.remove("dragging");
      if (d) act(d, tf);
      else { card.style.transform = ""; $("c-stamp").className = "stamp"; }
    }
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);
  })();

  document.querySelectorAll(".act").forEach(function (b) {
    b.addEventListener("click", function () { act(b.dataset.act); });
  });

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (screen === "play" && !paused && !menus.top()) { // Esc and P: js/input.js calls pauseKey
      const map = { arrowright: "R", d: "R", arrowleft: "A", a: "A", arrowup: "S", w: "S" };
      if (map[k]) { e.preventDefault(); act(map[k]); }
    }
  });

  // ---- Pause ----
  function pause() {
    if (screen !== "play" || paused || !run) return;
    paused = true;
    $("p-rule").textContent = "Today's rule, " + G.DAYS[run.day].rule.toLowerCase() + ": " + G.DAYS[run.day].text +
      (run.day >= 2 ? " " + G.PRECEDENCE : "");
    $("pause").hidden = false;
    $("resume-btn").focus({ preventScroll: true });
  }
  function pauseKey() { if (menus.top()) return; if (paused) resume(); else pause(); }
  function resume() {
    paused = false; $("pause").hidden = true; last = performance.now();
  }

  // ---- Frame loop ----
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (screen === "play" && run && !paused && run.state === "day") {
      const wasEmpty = !run.inbox.length;
      const arrived = run.tick(dt);
      if (arrived.length) {
        if (wasEmpty || (run.t - lastArrival > 10 && run.t - lastBanner > 20)) gotMail(); else G.sound.chime();
        lastArrival = run.t;
        if (wasEmpty || run.inbox[0] === arrived[0]) renderCard();
        renderList();
      }
      hud();
      after();
    }
    requestAnimationFrame(frame);
  }

  // ---- Sharing ----
  function canShareSheet() { return !!navigator.share && touch; }

  function shareText() {
    const t = G.TITLES[run.titleFor()], pct = Math.round(run.accuracy() * 100);
    const first = run.state === "burnout"
      ? "I am out of the office. I survived until " + G.DAYS[run.day].short + " " + G.clock(run.t) + "."
      : "I am out of the office. I made it to Friday 5 PM with " + run.inbox.length + " unread.";
    return first + "\nTitle: " + t.name + ". " + run.sorted + " sorted, " + pct + "% right.\n" +
      run.dayEmoji() + "\nInbox Zero Hero " + SITE_URL;
  }

  function shareInfo(id) {
    const t = G.TITLES[id], burnout = run.state === "burnout", days = [];
    for (let d = 0; d < 5; d++) {
      const s = run.days[d];
      days.push({ short: G.DAYS[d].short, state: !s ? "none" : s.burnout ? "burn" : s.unread < 10 ? "zero" : s.unread < 50 ? "some" : "lots" });
    }
    return {
      kicker: burnout ? "Burned out " + G.DAYS[run.day].short + " " + G.clock(run.t) : "Fri 5:00 PM",
      title: t.name, line: t.line, burnout: burnout, days: days,
      stats: [["score", run.score.toLocaleString()], ["sorted", String(run.sorted)],
        ["right", Math.round(run.accuracy() * 100) + "%"], ["unread", String(run.inbox.length)]]
    };
  }

  function status(t) { $("e-status").textContent = t; }

  function cardBlob() {
    return new Promise(function (resolve, reject) {
      try { $("share-card").toBlob(function (b) { b ? resolve(b) : reject(new Error("no image")); }, "image/png"); }
      catch (e) { reject(e); }
    });
  }

  function share() {
    G.sound.click();
    const text = shareText();
    if (canShareSheet()) {
      cardBlob().then(function (blob) {
        const file = new File([blob], "inbox-zero-hero.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], text: text });
        return navigator.share({ text: text });
      }, function () { return navigator.share({ text: text }); }).catch(function (e) {
        if (e && e.name === "AbortError") return;
        copy(text);
      });
    } else copy(text);
  }

  function copy(text) {
    const done = function () { status("Copied. Paste it in the group chat."); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
    function fallback() {
      const t = document.createElement("textarea");
      t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); done(); } catch (e) { status("Couldn't copy here. Try a screenshot!"); }
      t.remove();
    }
  }

  function saveImage() {
    G.sound.click();
    cardBlob().then(function (blob) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "inbox-zero-hero.png";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      status("Saved. Attach it to your next all-staff email.");
    }, function () { status("Can't save the picture from here. Try a screenshot!"); });
  }

  // ---- Wiring ----
  $("start-btn").addEventListener("click", function () { G.sound.click(); newRun(); showRule(0); });
  $("r-go").addEventListener("click", function () { G.sound.click(); startDay(); });
  $("d-go").addEventListener("click", function () { G.sound.click(); startDay(); });
  $("again-btn").addEventListener("click", function () { G.sound.click(); newRun(); startDay(); });
  $("file-btn").addEventListener("click", function () { G.sound.click(); showFile(); });
  $("e-file-btn").addEventListener("click", function () { G.sound.click(); showFile(); });
  $("f-back").addEventListener("click", function () {
    G.sound.click();
    if ($("f-back").dataset.back === "end" && run) show("end"); else showStart();
  });
  $("share-btn").addEventListener("click", share);
  $("save-btn").addEventListener("click", saveImage);
  $("pause-btn").addEventListener("click", function () { G.sound.click(); pause(); });
  $("resume-btn").addEventListener("click", function () { G.sound.click(); resume(); });
  $("quit-btn").addEventListener("click", function () { G.sound.click(); showStart(); });
  const mutes = [$("mute-btn"), $("hm-mute")];
  function syncMute() {
    mutes.forEach(function (m) {
      m.setAttribute("aria-pressed", G.sound.muted ? "true" : "false");
      m.setAttribute("aria-label", G.sound.muted ? "Sound off" : "Sound on");
    });
  }
  mutes.forEach(function (m) { m.addEventListener("click", function () { menus.mute(); G.sound.click(); }); });

  const menus = window.ML.menus({
    input: input,
    screen: function () { return screen === "play" ? (paused ? $("pause") : null) : $("s-" + screen); },
    help: function () {
      const today = screen === "play" && run ? "<p><b>Today's rule:</b> " + G.DAYS[run.day].text + (run.day >= 2 ? " " + G.PRECEDENCE : "") + "</p>" : "";
      return "<p>One workweek of email. Every message has one right answer:</p>" +
        "<ul><li><b>Reply</b> if it needs you now.</li><li><b>Archive</b> if it never needs you.</li><li><b>Snooze</b> if it needs you someday. It comes back.</li></ul>" +
        "<p>Each morning adds a new rule. A wrong call brings a follow-up. At 99 unread you burn out; make it to Friday, 5 PM, to win.</p>" + today;
    },
    table: ["left", "up", "right", "confirm", "back", "pause", "help", "mute"],
    rows: ["sound", "volume", "text", "motion", "swap", "rumble"],
    oldMute: "izh.muted",
    beforeOpen: pause,
    apply: function (s) { G.sound.setMuted(!s.sound); G.sound.setVolume(s.volume); syncMute(); if (run) fitBody(); },
    frame: function (io) {
      if (io.hit("left")) act("A"); else if (io.hit("right")) act("R"); else if (io.hit("up")) act("S");
    },
  });

  // Title bar icon and start-screen art.
  const icon = G.spriteCanvas("envelope", 1);
  $("tb-icon").appendChild(icon);
  // HyperMail chrome icons: toolbar 32x32, folders 16x16, logo 16x16 at 2x.
  document.querySelectorAll(".hm [data-ico]").forEach(function (el) {
    const id = el.dataset.ico, small = id.charAt(0) === "f";
    el.appendChild(G.spriteCanvas(id, 1, small ? 16 : 32));
  });
  $("hm-logo").appendChild(G.spriteCanvas("hmLogo", 2, 16));
  $("gm-ico").appendChild(G.spriteCanvas("envelope", 1));
  (function () {
    const art = $("start-art");
    [["mum", 0, 0], ["gary", 34, 18], ["boss", 18, 46]].forEach(function (a, i) {
      const c = G.spriteCanvas(a[0], 2);
      c.style.left = a[1] + "%"; c.style.top = a[2] + "%"; c.style.width = c.style.height = "55%"; c.style.zIndex = i;
      art.appendChild(c);
    });
  })();

  // Console helpers for testing: IZH.debug.jump(3) starts Thursday; .end() / .burnout() finish now.
  G.debug = {
    jump: function (d) {
      newRun();
      for (let i = 0; i < d; i++) { run.startDay(); run.days[i].unread = 4; run.inbox = []; run.pending = []; }
      startDay();
    },
    end: function () { if (run) { run.day = 4; run.endDay(); after(); } },
    burnout: function () { if (run) { while (run.inbox.length < T.BURNOUT) run.inbox.push(run.inbox[0] || run.make("gary", "Test", "Test.", "A")); run.checkBurnout(); after(); } },
    run: function () { return run; }
  };

  showStart();
  requestAnimationFrame(function (t) { last = t; frame(t); });
})();
