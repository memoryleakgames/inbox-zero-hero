/* Inbox Zero Hero – canvas pictures: the 1080x1080 "performance review" share card, and the link preview
   (1200x630) / home page card (1200x675) drawn by social/card.html. Needs Rubik loaded first (see G.fontsReady). */
(function () {
  "use strict";
  const G = (window.IZH = window.IZH || {});
  const C = { paper: "#FAF7F0", beige: "#EFE7D3", ink: "#1E2328", slate: "#4C5966", coral: "#FF6B57", sunny: "#FFC845",
    sky: "#3DA5F4", glow: "#80FF84", grape: "#7A5CFF", k: "#000000", white: "#FFFFFF", green: "#1D6831" };

  G.fontsReady = function () {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(["800 40px Rubik", "700 40px Rubik", "500 40px Rubik", "400 40px Rubik",
      "700 40px 'Pixelify Sans'", "500 40px 'Pixelify Sans'"].map(function (f) {
      return document.fonts.load(f);
    })).catch(function () { /* fall back to system fonts */ });
  };

  function box(x, ctx, l, t, w, h, fill, shadow) {
    if (shadow) { ctx.fillStyle = C.k; ctx.fillRect(l + shadow, t + shadow, w, h); }
    ctx.fillStyle = C.k; ctx.fillRect(l, t, w, h);
    ctx.fillStyle = fill; ctx.fillRect(l + x, t + x, w - 2 * x, h - 2 * x);
  }

  // Word-wrap `text` into lines no wider than w. Returns the lines.
  function wrap(ctx, text, w) {
    const words = String(text).split(" "), lines = [];
    let line = "";
    words.forEach(function (word) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > w && line) { lines.push(line); line = word; } else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }
  function text(ctx, s, x, y, font, col, align) {
    ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align || "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText(s, x, y);
  }
  // Fit a heading into at most two lines, shrinking the size until it fits.
  function heading(ctx, s, x, y, w, size, col) {
    let lines;
    for (; size > 30; size -= 4) {
      ctx.font = "800 " + size + "px Rubik, sans-serif";
      lines = wrap(ctx, s, w);
      if (lines.length <= 2) break;
    }
    lines.forEach(function (l, i) { text(ctx, l, x, y + i * size * 1.08, "800 " + size + "px Rubik, sans-serif", col); });
    return y + (lines.length - 1) * size * 1.08;
  }

  const DAY_COL = { zero: C.glow, some: C.sunny, lots: C.coral, burn: C.k, none: C.white };

  // info: { kicker, title, line, stats: [[label, value]...], days: [{short, state}], burnout }
  G.drawShare = function (cv, info) {
    const ctx = cv.getContext("2d"), W = 1080, H = 1080;
    cv.width = W; cv.height = H;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = info.burnout ? C.slate : C.coral; ctx.fillRect(0, 0, W, H);
    // The window
    box(6, ctx, 60, 60, 950, 950, C.paper, 14);
    ctx.fillStyle = C.beige; ctx.fillRect(66, 66, 938, 92); ctx.fillStyle = C.k; ctx.fillRect(66, 158, 938, 6);
    G.drawSprite(ctx, "envelope", 86, 80, 2);
    text(ctx, "Inbox Zero Hero", 168, 126, "800 40px Rubik, sans-serif", C.ink);
    text(ctx, info.kicker, 984, 126, "700 30px Rubik, sans-serif", C.slate, "right");
    // Reviewer
    box(5, ctx, 112, 206, 138, 138, C.white);
    G.drawSprite(ctx, "boss", 117, 211, 4);
    text(ctx, "Reviewed by Diane Whitlock", 280, 256, "500 30px Rubik, sans-serif", C.slate);
    text(ctx, info.burnout ? "Status: out of office" : "Your title this week:", 280, 306, "700 34px Rubik, sans-serif", C.ink);
    // Title + line
    let y = heading(ctx, info.title, 112, 448, 860, 84, C.ink);
    ctx.font = "500 36px Rubik, sans-serif";
    wrap(ctx, info.line, 860).slice(0, 3).forEach(function (l, i) { text(ctx, l, 112, y + 70 + i * 46, "500 36px Rubik, sans-serif", C.ink); });
    // Stats
    const sy = 740;
    info.stats.slice(0, 4).forEach(function (s, i) {
      const x = 112 + i * 218;
      box(5, ctx, x, sy, 200, 120, i === 0 ? C.sunny : C.white);
      text(ctx, s[1], x + 100, sy + 66, "800 46px Rubik, sans-serif", C.ink, "center");
      text(ctx, s[0], x + 100, sy + 102, "500 24px Rubik, sans-serif", C.slate, "center");
    });
    // Days
    info.days.forEach(function (d, i) {
      const x = 112 + i * 174;
      box(5, ctx, x, 896, 156, 64, DAY_COL[d.state] || C.white);
      text(ctx, d.short, x + 78, 940, "700 30px Rubik, sans-serif", d.state === "burn" ? C.white : C.ink, "center");
    });
    text(ctx, "memoryleakgames.com/inbox-zero-hero", W / 2, 1050, "700 26px Rubik, sans-serif", C.k, "center");
  };

  // ---- HyperMail Online, drawn for the previews (matches the play screen in css/styles.css) ----
  const HM = { navy: "#14213D", navy2: "#23365E", navyL: "#3E5688", teal: "#1C7C8C", tealL: "#4FB3C1", tealD: "#0E4C57",
    gold: "#F4C542", goldL: "#FFE58A", goldD: "#9C7410", pale: "#E4ECF4", paleD: "#9AABBF", alt: "#F3F6FA" };
  const PIX = "'Pixelify Sans', 'Courier New', monospace";

  function bevel(ctx, l, t, w, h, fill, light, dark) {
    ctx.fillStyle = C.k; ctx.fillRect(l, t, w, h);
    ctx.fillStyle = dark; ctx.fillRect(l + 1, t + 1, w - 2, h - 2);
    ctx.fillStyle = light; ctx.fillRect(l + 1, t + 1, w - 4, h - 4);
    ctx.fillStyle = fill; ctx.fillRect(l + 3, t + 3, w - 6, h - 6);
  }
  function sunk(ctx, l, t, w, h, fill) {
    ctx.fillStyle = C.k; ctx.fillRect(l, t, w, h);
    ctx.fillStyle = HM.paleD; ctx.fillRect(l + 1, t + 1, w - 2, h - 2);
    ctx.fillStyle = fill; ctx.fillRect(l + 3, t + 3, w - 4, h - 4);
  }
  function sprite(ctx, id, x, y, scale, size) {
    // Sprites are drawn on a 32 grid; `size` 16 ones just use the top-left 16x16.
    G.drawSprite(ctx, id, Math.round(x), Math.round(y), scale);
  }

  // The client window at (L, T), size W x H. Everything inside is laid out for W of about 680.
  function drawClient(ctx, L, T, W, H) {
    ctx.fillStyle = C.k; ctx.fillRect(L - 3, T - 3, W + 6, H + 6);
    ctx.fillStyle = HM.navy; ctx.fillRect(L, T, W, H);
    ctx.fillStyle = HM.navy2;
    for (let y = T + 3; y < T + H; y += 6) for (let x = L + 3; x < L + W; x += 6) ctx.fillRect(x, y, 1, 1);
    // Title bar
    ctx.fillStyle = HM.teal; ctx.fillRect(L, T, W, 40);
    ctx.fillStyle = HM.tealL; ctx.fillRect(L, T, W, 2);
    ctx.fillStyle = HM.tealD; ctx.fillRect(L, T + 38, W, 2);
    ctx.fillStyle = C.k; ctx.fillRect(L, T + 40, W, 2);
    sprite(ctx, "hmLogo", L + 6, T + 4, 2);
    text(ctx, "HyperMail", L + 46, T + 27, "700 20px " + PIX, HM.gold);
    ctx.font = "700 20px " + PIX;
    const hw = ctx.measureText("HyperMail ").width;
    text(ctx, "Online", L + 46 + hw, T + 27, "500 20px " + PIX, C.white);
    ctx.font = "500 20px " + PIX;
    text(ctx, "· Inbox (99+)", L + 46 + hw + ctx.measureText("Online ").width, T + 27, "500 16px Rubik, sans-serif", "#DDF3F6");
    text(ctx, "Fri 4:58 PM", L + W - 10, T + 27, "500 16px Rubik, sans-serif", C.white, "right");
    // Toolbar
    const tt = T + 42;
    ctx.fillStyle = HM.navy2; ctx.fillRect(L, tt, W, 68);
    ctx.fillStyle = C.k; ctx.fillRect(L, tt + 68, W, 2);
    [["tArchive", "← Archive", "needs you: never"], ["tSnooze", "↑ Snooze", "needs you: someday"], ["tReply", "Reply →", "needs you: now"]]
      .forEach(function (b, i) {
        const x = L + 8 + i * 172;
        bevel(ctx, x, tt + 8, 164, 52, HM.gold, HM.goldL, HM.goldD);
        sprite(ctx, b[0], x + 8, tt + 18, 1);
        text(ctx, b[1], x + 44, tt + 31, "700 19px " + PIX, C.k);
        text(ctx, b[2], x + 44, tt + 49, "500 11px Rubik, sans-serif", C.k);
      });
    text(ctx, "99", L + W - 72, tt + 48, "800 38px Rubik, sans-serif", "#FF5A47", "right");
    text(ctx, "unread", L + W - 10, tt + 46, "500 15px " + PIX, C.white, "right");
    // Folders
    const mt = tt + 78, mh = T + H - 8 - mt, fw = 128;
    sunk(ctx, L + 8, mt, fw, mh, HM.pale);
    [["fInbox", "Inbox", "99+"], ["fSnooze", "Snoozed", "4"], ["fArchive", "Archive", "37"], ["fSent", "Sent", "52"]].forEach(function (f, i) {
      const y = mt + 8 + i * 28;
      if (i === 0) { ctx.fillStyle = HM.navy2; ctx.fillRect(L + 12, y - 2, fw - 8, 26); }
      sprite(ctx, f[0], L + 16, y + 3, 1);
      text(ctx, f[1], L + 38, y + 17, "500 15px " + PIX, i === 0 ? C.white : C.ink);
      text(ctx, f[2], L + fw, y + 17, "700 14px Rubik, sans-serif", i === 0 ? HM.gold : C.ink, "right");
    });
    // Message list
    const rl = L + 8 + fw + 8, rw = L + W - 8 - rl;
    sunk(ctx, rl, mt, rw, 4 * 26 + 4, C.white);
    [["Gary Pruitt", "ALL", "Who took my stapler", "9:02 AM"], ["Diane Whitlock", "", "k", "4:51 PM"],
      ["Mum", "", "Are you alive?", "4:50 PM"], ["IT Helpdesk", "", "URGENT: password expires", "4:47 PM"]].forEach(function (r, i) {
      const y = mt + 3 + i * 26;
      ctx.fillStyle = i === 0 ? HM.goldL : i % 2 ? HM.alt : C.white; ctx.fillRect(rl + 3, y, rw - 4, 26);
      text(ctx, r[0], rl + 10, y + 18, "700 14px Rubik, sans-serif", C.ink);
      let x = rl + 130;
      if (r[1]) { box(1, ctx, x, y + 5, 30, 16, C.grape); text(ctx, r[1], x + 15, y + 17, "700 11px " + PIX, C.white, "center"); x += 38; }
      text(ctx, r[2], x, y + 18, (i === 0 ? "700" : "400") + " 14px Rubik, sans-serif", C.ink);
      text(ctx, r[3], rl + rw - 8, y + 18, "400 13px Rubik, sans-serif", C.slate, "right");
    });
    // Preview pane
    const pt = mt + 4 * 26 + 12, ph = T + H - 8 - pt;
    sunk(ctx, rl, pt, rw, ph, C.white);
    ctx.fillStyle = HM.pale; ctx.fillRect(rl + 3, pt + 3, rw - 4, 84);
    ctx.fillStyle = HM.paleD; ctx.fillRect(rl + 3, pt + 87, rw - 4, 1);
    box(1, ctx, rl + 14, pt + 13, 66, 66, C.white);
    G.drawSprite(ctx, "gary", rl + 15, pt + 14, 2);
    [["From:", "Gary Pruitt", " (Facilities)"], ["Subject:", "Who took my stapler", ""], ["Received:", "Fri 9:02 AM", ""]].forEach(function (f, i) {
      const y = pt + 30 + i * 22;
      text(ctx, f[0], rl + 94, y, "500 14px " + PIX, HM.navyL);
      text(ctx, f[1], rl + 170, y, (i < 2 ? "700" : "400") + " 15px Rubik, sans-serif", C.ink);
      if (f[2]) { ctx.font = "700 15px Rubik, sans-serif"; text(ctx, f[2], rl + 170 + ctx.measureText(f[1]).width, y, "400 15px Rubik, sans-serif", C.slate); }
    });
    box(1, ctx, rl + 14, pt + 98, 182, 22, C.grape);
    text(ctx, "Reply-all · 412 people", rl + 105, pt + 114, "700 13px " + PIX, C.white, "center");
    ctx.font = "400 19px Rubik, sans-serif";
    wrap(ctx, "Whoever took the good stapler from desk 4B: I am not angry. I am disappointed.", rw - 32).slice(0, 3)
      .forEach(function (line, i) { text(ctx, line, rl + 14, pt + 148 + i * 26, "400 19px Rubik, sans-serif", C.ink); });
    // "You've received mail!"
    ctx.font = "700 18px " + PIX;
    const gw = ctx.measureText("You've received mail!").width + 58, gl = rl + rw - gw - 14, gt = T + H - 8 - 56;
    ctx.fillStyle = C.k; ctx.fillRect(gl + 4, gt + 4, gw, 42);
    bevel(ctx, gl, gt, gw, 42, HM.gold, HM.goldL, HM.goldD);
    G.drawSprite(ctx, "envelope", gl + 6, gt + 5, 1);
    text(ctx, "You've received mail!", gl + 44, gt + 27, "700 18px " + PIX, C.k);
  }

  // mode "wide" = 1200x630 link preview, "home" = 1200x675 home page card.
  // The home card is cropped to about its middle square, so everything that matters sits in the middle.
  G.drawPreview = function (cv, mode) {
    const W = 1200, H = mode === "home" ? 675 : 630, ctx = cv.getContext("2d");
    cv.width = W; cv.height = H;
    ctx.imageSmoothingEnabled = false;
    if (mode === "home") {
      ctx.fillStyle = C.coral; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.k; ctx.fillRect(0, 90, W, 6);
      ctx.font = "800 46px Rubik, sans-serif";
      const tw = ctx.measureText("Inbox Zero Hero").width, tx = (W - tw - 80) / 2;
      G.drawSprite(ctx, "envelope", tx, 12, 2);
      text(ctx, "Inbox Zero Hero", tx + 80, 62, "800 46px Rubik, sans-serif", C.ink);
      drawClient(ctx, 262, 126, 676, 520);
      return;
    }
    // Wide: studio title on the left, the HyperMail client on the right.
    ctx.fillStyle = C.coral; ctx.fillRect(0, 0, W, H);
    G.drawSprite(ctx, "envelope", 56, 70, 3);
    text(ctx, "Inbox", 56, 250, "800 78px Rubik, sans-serif", C.ink);
    text(ctx, "Zero Hero", 56, 334, "800 78px Rubik, sans-serif", C.ink);
    text(ctx, "Swipe your way to zero.", 58, 414, "500 32px Rubik, sans-serif", C.ink);
    text(ctx, "Reply-all is coming.", 58, 456, "500 32px Rubik, sans-serif", C.ink);
    text(ctx, "memoryleakgames.com", 58, 560, "700 24px Rubik, sans-serif", C.ink);
    drawClient(ctx, 500, 40, 660, 550);
  };
})();
