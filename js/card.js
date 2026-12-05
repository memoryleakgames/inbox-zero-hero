/* Inbox Zero Hero – canvas pictures: the 1080x1080 "performance review" share card, and the link preview
   (1200x630) / home page card (1200x675) drawn by social/card.html. Needs Rubik loaded first (see G.fontsReady). */
(function () {
  "use strict";
  const G = (window.IZH = window.IZH || {});
  const C = { paper: "#FAF7F0", beige: "#EFE7D3", ink: "#1E2328", slate: "#4C5966", coral: "#FF6B57", sunny: "#FFC845",
    sky: "#3DA5F4", glow: "#80FF84", grape: "#7A5CFF", k: "#000000", white: "#FFFFFF", green: "#1D6831" };

  G.fontsReady = function () {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(["800 40px Rubik", "700 40px Rubik", "500 40px Rubik", "400 40px Rubik"].map(function (f) {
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

  // A sample message card, for the previews.
  function sampleCard(ctx, l, t, w, h, from, name, meta, subj, body, badge) {
    box(5, ctx, l, t, w, h, C.white, 10);
    box(4, ctx, l + 24, t + 22, 72, 72, C.white);
    if (G.SPRITES[from]) G.drawSprite(ctx, from, l + 28, t + 26, 2);
    text(ctx, name, l + 116, t + 54, "700 30px Rubik, sans-serif", C.ink);
    text(ctx, meta, l + 116, t + 88, "400 24px Rubik, sans-serif", C.slate);
    let y = t + 136;
    if (badge) {
      ctx.font = "700 22px Rubik, sans-serif";
      const bw = ctx.measureText(badge).width + 24;
      box(3, ctx, l + 24, y - 26, bw, 36, C.grape);
      text(ctx, badge, l + 36, y, "700 22px Rubik, sans-serif", C.k);
      y += 48;
    }
    text(ctx, subj, l + 24, y, "700 30px Rubik, sans-serif", C.ink);
    ctx.font = "400 28px Rubik, sans-serif";
    wrap(ctx, body, w - 48).slice(0, 4).forEach(function (line, i) { text(ctx, line, l + 24, y + 44 + i * 36, "400 28px Rubik, sans-serif", C.ink); });
  }

  // The home page card crops the sides (down to about a square), so everything that matters sits in the middle.
  function drawHome(ctx, W, H) {
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = C.coral; ctx.fillRect(0, 0, W, 96); ctx.fillStyle = C.k; ctx.fillRect(0, 96, W, 6);
    ctx.font = "800 44px Rubik, sans-serif";
    const tw = ctx.measureText("Inbox Zero Hero").width, tx = (W - tw - 80) / 2;
    G.drawSprite(ctx, "envelope", tx, 16, 2);
    text(ctx, "Inbox Zero Hero", tx + 80, 64, "800 44px Rubik, sans-serif", C.ink);
    // The card stack, centred
    const cw = 560, ch = 330, cl = (W - cw) / 2, ct = 140;
    box(4, ctx, cl + 20, ct + 20, cw, ch, C.beige);
    box(4, ctx, cl + 10, ct + 10, cw, ch, C.white);
    ctx.save();
    ctx.translate(W / 2, ct + ch / 2); ctx.rotate(-0.035); ctx.translate(-W / 2, -(ct + ch / 2));
    sampleCard(ctx, cl, ct, cw, ch, "gary", "Gary Pruitt", "Facilities · 9:02 AM", "Who took my stapler",
      "Whoever took the good stapler from desk 4B: I am not angry. I am disappointed.", "Reply-all · 412 people");
    ctx.restore();
    // Buttons
    const by = 540, bw = 180, gap = 18, bl = (W - 3 * bw - 2 * gap) / 2;
    [["← Archive", C.sky], ["↑ Snooze", C.sunny], ["Reply →", C.glow]].forEach(function (b, i) {
      const x = bl + i * (bw + gap);
      box(4, ctx, x, by, bw, 64, b[1], 6);
      text(ctx, b[0], x + bw / 2, by + 43, "700 28px Rubik, sans-serif", C.k, "center");
    });
  }

  // mode "wide" = 1200x630 link preview, "home" = 1200x675 home page card.
  G.drawPreview = function (cv, mode) {
    const W = 1200, H = mode === "home" ? 675 : 630, ctx = cv.getContext("2d");
    cv.width = W; cv.height = H;
    ctx.imageSmoothingEnabled = false;
    if (mode === "home") return drawHome(ctx, W, H);
    ctx.fillStyle = C.coral; ctx.fillRect(0, 0, W, H);
    const top = mode === "home" ? 40 : 30, bh = H - top * 2 - 10;
    // Window
    box(6, ctx, 40, top, 1110, bh, C.paper, 12);
    ctx.fillStyle = C.beige; ctx.fillRect(46, top + 6, 1098, 70); ctx.fillStyle = C.k; ctx.fillRect(46, top + 76, 1098, 6);
    G.drawSprite(ctx, "envelope", 62, top + 9, 2);
    text(ctx, "Inbox (99+)", 140, top + 56, "800 34px Rubik, sans-serif", C.ink);
    text(ctx, "Fri 4:58 PM", 1124, top + 56, "700 30px Rubik, sans-serif", C.slate, "right");
    // Left: title
    const ly = top + 170;
    text(ctx, "Inbox", 84, ly, "800 96px Rubik, sans-serif", C.ink);
    text(ctx, "Zero Hero", 84, ly + 100, "800 96px Rubik, sans-serif", C.ink);
    text(ctx, "Swipe your way to zero.", 86, ly + 168, "500 34px Rubik, sans-serif", C.ink);
    text(ctx, "Reply-all is coming.", 86, ly + 212, "500 34px Rubik, sans-serif", C.ink);
    // Buttons
    const by = top + bh - 96;
    [["← Archive", C.sky, 84], ["↑ Snooze", C.sunny, 284], ["Reply →", C.glow, 484]].forEach(function (b) {
      box(4, ctx, b[2], by, 180, 62, b[1], 6);
      text(ctx, b[0], b[2] + 90, by + 42, "700 28px Rubik, sans-serif", C.k, "center");
    });
    // Right: the card stack
    const cl = 700, ct = top + 112, cw = 410, ch = bh - 150;
    box(4, ctx, cl + 20, ct + 20, cw, ch, C.beige);
    box(4, ctx, cl + 10, ct + 10, cw, ch, C.white);
    ctx.save();
    ctx.translate(cl + cw / 2, ct + ch / 2); ctx.rotate(-0.04); ctx.translate(-(cl + cw / 2), -(ct + ch / 2));
    sampleCard(ctx, cl, ct, cw, ch, "gary", "Gary Pruitt", "Facilities · 9:02 AM", "Who took my stapler",
      "Whoever took the good stapler from desk 4B: I am not angry. I am disappointed.", "Reply-all · 412 people");
    ctx.restore();
  };
})();
