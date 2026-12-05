/* Inbox Zero Hero – the rules engine. No DOM here, so tools/sim.html can run it headless.
   new IZH.Run(seedRandom?) holds one workweek. main.js calls startDay(), tick(dt) every frame and act("R"|"A"|"S"). */
(function () {
  "use strict";
  const G = (window.IZH = window.IZH || {});

  // ---- Tuning (seconds and message counts) ----
  const T = G.TUNING = {
    DAY_SECONDS: 75,                 // 9 AM to 5 PM
    OVERNIGHT: [3, 5, 7, 9, 10],       // new mail already waiting at 9 AM, Mon..Fri (plus anything carried over)
    ARRIVALS: [10, 13, 17, 20, 22],  // new mail during the day
    RULE_SHARE: [0, 0.35, 0.35, 0.35, 0.45], // share of a day's new mail drawn from that day's rule
    FRIDAY_RUSH: 0.7,                // < 1 packs Friday's arrivals toward 5 PM
    QUIET_END: 4,                    // no new mail in the last seconds of a day, so zero unread is possible
    BURNOUT: 99,
    SAFE_DAYS: 1,                    // no burnout on the first days (Monday is a warm-up)
    POINTS: 10,
    STREAK_X2: 5, STREAK_X3: 10,     // right calls in a row for each multiplier
    HESITATE: 6,                     // seconds of dithering (with mail waiting) that ends a streak
    RETURN_DELAY: 12,                // Thu/Fri: snoozed mail comes back this many seconds later
    SPAWN_DELAYS: [0.6, 1.3, 2.1]    // reply-all fallout lands this long after you reply
  };

  const GROUPS = ["reply", "archive", "snooze", "boss", "all", "urgent", "invite"];
  const RULE_OF_DAY = [null, "boss", "all", "urgent", "invite"];

  function shuffle(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pick(a, rnd) { return a[Math.floor(rnd() * a.length)]; }

  G.isCast = function (from) { return Object.prototype.hasOwnProperty.call(G.CAST, from); };
  G.senderName = function (from) { return G.isCast(from) ? G.CAST[from].name : from; };

  // Clock text for a time into the day: "10:42 AM".
  G.clock = function (t) {
    const mins = 9 * 60 + Math.min(480, Math.floor(t / T.DAY_SECONDS * 480));
    const h = Math.floor(mins / 60), m = mins % 60;
    return ((h + 11) % 12 + 1) + ":" + (m < 10 ? "0" : "") + m + " " + (h < 12 ? "AM" : "PM");
  };

  function Run(rnd) {
    this.rnd = rnd || Math.random;
    this.day = -1;          // 0 = Monday
    this.t = 0;             // seconds into the day
    this.state = "idle";    // idle | day | dayEnd | burnout | done
    this.inbox = [];        // unread, top card first
    this.pending = [];      // {at, msg, front} not yet arrived today
    this.morning = [];      // arrives at the next 9 AM (snoozed mail)
    this.score = 0; this.streak = 0; this.bestStreak = 0; this.idle = 0;
    this.sorted = 0; this.right = 0; this.storms = 0;
    this.days = [];         // per day: {sorted, right, unread, burnout}
    this.nextId = 1;
    this.deck = {};
    const r = this.rnd;
    GROUPS.forEach(function (g) {
      this.deck[g] = shuffle(G.MAIL[g].list.map(function (m) { return { m: m, g: g }; }), r);
    }, this);
  }

  Run.prototype.make = function (from, subj, body, ok, extra) {
    const msg = { id: this.nextId++, from: from, subj: subj, body: body, ok: ok, right: ok.charAt(0),
      tag: "", kind: "base", boss: from === "boss", why: "" };
    for (const k in extra || {}) msg[k] = extra[k];
    return msg;
  };

  // A message from the content file, with its rule tag and the reason shown on a wrong call.
  Run.prototype.fromDeck = function (item) {
    const m = item.m, tag = G.MAIL[item.g].tag, boss = m[0] === "boss";
    let why = G.WHY[m[3]];
    if (tag === "boss") why = G.WHY.boss;
    else if (tag === "all") why = boss ? G.WHY.allBoss : G.WHY.all;
    else if (tag === "urgent") why = boss ? G.WHY.urgentBoss : G.WHY.urgent;
    else if (tag === "invite") why = G.WHY.invite;
    else if (boss) why = G.WHY.boss;
    return this.make(m[0], m[1], m[2], m[3], { tag: tag, why: why, group: item.g });
  };

  // Draw n new messages for day d: a share from today's rule, the rest from everything unlocked so far.
  Run.prototype.draw = function (d, n) {
    const out = [], rule = RULE_OF_DAY[d], deck = this.deck, r = this.rnd;
    // Monday opens with one of each action, so the first three cards teach the basics.
    if (d === 0) ["reply", "archive", "snooze"].forEach(function (g) { if (deck[g].length) out.push(deck[g].pop()); });
    let ruleN = rule ? Math.round(n * T.RULE_SHARE[d]) : 0;
    while (ruleN-- > 0 && deck[rule].length) out.push(deck[rule].pop());
    const open = GROUPS.filter(function (g) { return G.MAIL[g].day <= d + 1 && g !== "invite"; });
    while (out.length < n) {
      const avail = open.filter(function (g) { return deck[g].length; });
      if (!avail.length) break;
      // Weight by how many are left, so the mix stays even.
      let total = 0; avail.forEach(function (g) { total += deck[g].length; });
      let x = r() * total, g = avail[0];
      for (let i = 0; i < avail.length; i++) { x -= deck[avail[i]].length; if (x < 0) { g = avail[i]; break; } }
      out.push(deck[g].pop());
    }
    return out.map(this.fromDeck, this);
  };

  Run.prototype.startDay = function () {
    this.day++;
    const d = this.day;
    this.t = 0; this.idle = 0; this.state = "day";
    this.days[d] = { sorted: 0, right: 0, unread: 0, burnout: false };
    const first = this.draw(d, T.OVERNIGHT[d] + T.ARRIVALS[d]);
    const overnight = first.slice(0, T.OVERNIGHT[d]), later = first.slice(T.OVERNIGHT[d]);
    // Snoozed mail and anything that landed after hours arrive first thing.
    const early = function (m, r) {
      const mins = 6 * 60 + Math.floor(r() * 179);
      m.at = Math.floor(mins / 60) + ":" + (mins % 60 < 10 ? "0" : "") + (mins % 60) + " AM";
      return m;
    };
    this.morning.forEach(function (m) { this.inbox.push(early(this.returned(m), this.rnd)); }, this);
    this.morning = [];
    overnight.forEach(function (m) { this.inbox.push(early(m, this.rnd)); }, this);
    const n = later.length;
    later.forEach(function (m, i) {
      let f = (i + 0.2 + this.rnd() * 0.6) / n;
      if (d === 4) f = Math.pow(f, T.FRIDAY_RUSH);
      this.pending.push({ at: f * (T.DAY_SECONDS - T.QUIET_END), msg: m, front: false });
    }, this);
    this.pending.sort(function (a, b) { return a.at - b.at; });
    this.checkBurnout();
  };

  // A snoozed message coming back. Mon–Wed: gentle (reply or snooze again). From Thursday: angry (reply only).
  Run.prototype.returned = function (orig) {
    const angry = this.day >= 3 || orig.snoozes >= 2;
    return this.make(orig.from, "Re: " + orig.subj.replace(/^Re: /, ""), pick(angry ? G.RETURNS.angry : G.RETURNS.gentle, this.rnd),
      angry ? "R" : "RS", { kind: "back", tag: "back", snoozes: orig.snoozes || 1, angry: angry,
        why: angry ? G.WHY.back : "Snoozed mail is back. Reply now, or snooze it again." });
  };

  Run.prototype.add = function (msg, front) {
    if (front) this.inbox.unshift(msg); else this.inbox.push(msg);
    msg.at = G.clock(this.t);
    this.checkBurnout();
    return msg;
  };

  Run.prototype.checkBurnout = function () {
    if (this.state === "day" && this.day >= T.SAFE_DAYS && this.inbox.length >= T.BURNOUT) {
      this.state = "burnout";
      this.days[this.day].burnout = true;
      this.days[this.day].unread = this.inbox.length;
    }
  };

  // Advance time. Returns the messages that arrived this frame (for the chime).
  Run.prototype.tick = function (dt) {
    if (this.state !== "day") return [];
    this.t += dt;
    if (this.inbox.length) {
      this.idle += dt;
      if (this.idle > T.HESITATE) this.streak = 0;
    }
    const arrived = [];
    while (this.pending.length && this.pending[0].at <= this.t && this.state === "day") {
      const p = this.pending.shift();
      arrived.push(this.add(p.msg, p.front));
    }
    if (this.state === "day" && this.t >= T.DAY_SECONDS) this.endDay();
    return arrived;
  };

  Run.prototype.endDay = function () {
    // Anything still on its way lands after hours: it's waiting tomorrow (or counts as unread on Friday).
    this.pending.forEach(function (p, i) { p.msg.at = "5:0" + Math.min(9, i + 1) + " PM"; this.inbox.push(p.msg); }, this);
    this.pending = [];
    this.days[this.day].unread = this.inbox.length;
    this.state = this.day >= 4 ? "done" : "dayEnd";
    if (this.day < 4 && this.day >= T.SAFE_DAYS && this.inbox.length >= T.BURNOUT) { this.state = "burnout"; this.days[this.day].burnout = true; }
  };

  Run.prototype.multiplier = function () {
    return this.streak >= T.STREAK_X3 ? 3 : this.streak >= T.STREAK_X2 ? 2 : 1;
  };

  // Sort the top card. Returns what happened, for the UI.
  Run.prototype.act = function (action) {
    if (this.state !== "day" || !this.inbox.length) return null;
    const msg = this.inbox.shift(), day = this.days[this.day];
    const correct = msg.ok.indexOf(action) >= 0;
    const res = { msg: msg, action: action, correct: correct, points: 0, mult: 1, why: correct ? "" : msg.why, spawned: "" };
    this.idle = 0;
    this.sorted++; day.sorted++;
    if (correct) {
      this.right++; day.right++;
      this.streak++; this.bestStreak = Math.max(this.bestStreak, this.streak);
      res.mult = this.multiplier();
      res.points = T.POINTS * res.mult;
      this.score += res.points;
    } else {
      this.streak = 0;
    }

    const replyAll = msg.tag === "all" || msg.tag === "spawn";
    if (action === "R" && replyAll) {
      // Reply-all breeds, whoever started it.
      this.storms++;
      res.spawned = "storm";
      const subj = "RE: " + msg.subj.replace(/^R[Ee]: /, "");
      const lines = shuffle(G.REPLY_ALL_SPAWN.slice(), this.rnd);
      T.SPAWN_DELAYS.forEach(function (delay, i) {
        const from = pick(G.COLLEAGUES, this.rnd);
        this.pending.push({ at: this.t + delay, front: false,
          msg: this.make(from, subj, lines[i], "A", { kind: "spawn", tag: "spawn", why: G.WHY.spawn }) });
      }, this);
      this.pending.sort(function (a, b) { return a.at - b.at; });
    } else if (action === "A" && msg.tag === "invite") {
      res.spawned = "sync";
      this.add(this.make(msg.from, "Re: " + msg.subj, G.QUICK_SYNC_NUDGE, "R", { kind: "followup", tag: "invite", why: G.WHY.invite }), true);
      this.pending.push({ at: this.t + 1.5, front: false,
        msg: this.make(msg.from, "Invite: Quick sync", pick(G.QUICK_SYNC, this.rnd), "R", { kind: "sync", tag: "invite", why: G.WHY.invite }) });
      this.pending.sort(function (a, b) { return a.at - b.at; });
    } else if (!correct) {
      // A wrong call brings a follow-up, straight to the top of the inbox.
      const key = msg.right + action;
      const pool = G.FOLLOWUPS[key] || G.FOLLOWUPS.RA;
      this.add(this.make(msg.from, "Re: " + msg.subj.replace(/^Re: /, ""), pick(pool, this.rnd), msg.right,
        { kind: "followup", tag: msg.tag === "back" ? "back" : msg.tag, why: msg.why, angry: msg.angry }), true);
      res.spawned = "followup";
    }

    if (action === "S" && correct) {
      msg.snoozes = (msg.snoozes || 0) + 1;
      if (this.day >= 3) {
        if (this.t + T.RETURN_DELAY < T.DAY_SECONDS) this.pending.push({ at: this.t + T.RETURN_DELAY, front: false, msg: this.returned(msg) });
        else if (this.day < 4) this.morning.push(msg);
        this.pending.sort(function (a, b) { return a.at - b.at; });
      } else this.morning.push(msg);
    }
    this.checkBurnout();
    return res;
  };

  Run.prototype.accuracy = function () { return this.sorted ? this.right / this.sorted : 0; };

  Run.prototype.titleFor = function () {
    if (this.state === "burnout") return "b" + (this.day + 1);
    const unread = this.inbox.length, acc = this.accuracy();
    if (unread === 0) return "hero";
    if (acc >= 0.9 && unread <= 10) return "eotm";
    if (acc < 0.6 && this.sorted >= 10) return "pmle";
    if (unread <= 25) return "mmm";
    if (this.storms >= 3) return "ras";
    if (unread >= 60) return "qq";
    return "meets";
  };

  // One emoji per day for the share text: unread at 5 PM, burnout, or not reached.
  Run.prototype.dayEmoji = function () {
    const out = [];
    for (let d = 0; d < 5; d++) {
      const s = this.days[d];
      if (!s) out.push("⬜");
      else if (s.burnout) out.push("💀");
      else if (s.unread < 10) out.push("📭");
      else if (s.unread < 50) out.push("📬");
      else out.push("📫");
    }
    return out.join("");
  };

  G.Run = Run;
})();
