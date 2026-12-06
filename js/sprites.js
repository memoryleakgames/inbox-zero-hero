/* Inbox Zero Hero – 32x32 pixel art as shape lists, drawn in code at whole-number scales.
   Shapes: ["b", x, y, w, h, col] outlined box (1 px black edge), ["r", x, y, w, h, col] plain rect,
   ["l", x1, y1, x2, y2, col] 1 px line. Colours are letters from PAL. */
(function () {
  "use strict";
  const G = (window.IZH = window.IZH || {});

  const PAL = G.PAL = {
    K: "#000000", W: "#FFFFFF", P: "#FAF7F0", E: "#EFE7D3", G: "#C9CED4", S: "#A7B0BA", D: "#5C6670", A: "#2C343D",
    Y: "#FFC845", U: "#3DA5F4", C: "#FF6B57", V: "#7A5CFF", L: "#80FF84", M: "#22AA3A", N: "#C8873A", T: "#8B5A2B",
    H: "#F2D2B0", I: "#BFE6FF", R: "#FF9EC4", O: "#FFE9A8"
  };

  // A head-and-shoulders person; `extra` shapes are drawn on top (hair, glasses, moustache).
  function person(bg, skin, shirt, extra, mouth) {
    return [["r", 0, 0, 32, 32, bg], ["b", 6, 25, 20, 9, shirt], ["r", 14, 22, 4, 4, skin],
      ["b", 9, 7, 14, 16, skin], ["r", 12, 13, 2, 2, "K"], ["r", 18, 13, 2, 2, "K"]]
      .concat(mouth || [["r", 14, 18, 4, 1, "K"]]).concat(extra || []);
  }

  G.SPRITES = {
    // Diane, the boss: bob, glasses, blazer.
    boss: person("C", "H", "A", [
      ["r", 8, 5, 16, 4, "T"], ["r", 8, 5, 3, 14, "T"], ["r", 21, 5, 3, 14, "T"], ["r", 11, 9, 4, 1, "T"],
      ["b", 11, 12, 4, 4, "I"], ["b", 17, 12, 4, 4, "I"], ["r", 15, 13, 2, 1, "K"],
      ["r", 12, 13, 2, 2, "K"], ["r", 18, 13, 2, 2, "K"], ["r", 13, 26, 6, 2, "W"], ["r", 15, 26, 2, 6, "C"]
    ], [["r", 13, 18, 6, 1, "K"]]),
    // Gary from Facilities: bald, moustache, hi-vis vest.
    gary: person("U", "N", "Y", [
      ["r", 9, 11, 1, 5, "A"], ["r", 22, 11, 1, 5, "A"], ["r", 12, 17, 8, 2, "A"],
      ["r", 9, 28, 14, 1, "W"], ["r", 15, 25, 2, 7, "C"]
    ], []),
    // HR: the corporate smiley badge on a lanyard.
    hr: [["r", 0, 0, 32, 32, "V"], ["l", 10, 0, 14, 6, "K"], ["l", 22, 0, 18, 6, "K"],
      ["b", 6, 6, 20, 20, "Y"], ["r", 11, 11, 2, 3, "K"], ["r", 19, 11, 2, 3, "K"],
      ["r", 10, 18, 1, 1, "K"], ["r", 21, 18, 1, 1, "K"], ["r", 11, 19, 1, 1, "K"], ["r", 20, 19, 1, 1, "K"],
      ["r", 12, 20, 8, 1, "K"], ["b", 9, 27, 14, 4, "P"], ["r", 11, 28, 10, 1, "S"]],
    // IT: a grey monitor showing a question mark.
    it: [["r", 0, 0, 32, 32, "E"], ["b", 4, 4, 24, 18, "G"], ["b", 7, 7, 18, 12, "U"],
      ["r", 14, 9, 4, 1, "W"], ["r", 18, 10, 1, 2, "W"], ["r", 16, 12, 2, 1, "W"], ["r", 16, 13, 1, 2, "W"],
      ["r", 16, 16, 1, 1, "W"], ["r", 13, 22, 6, 3, "S"], ["b", 8, 25, 16, 4, "S"], ["r", 23, 20, 2, 1, "M"]],
    // Mum: curly grey hair, big smile, pink cardigan.
    mum: person("Y", "T", "R", [
      ["r", 9, 4, 14, 4, "G"], ["r", 7, 6, 4, 9, "G"], ["r", 21, 6, 4, 9, "G"], ["r", 11, 3, 3, 2, "G"],
      ["r", 18, 3, 3, 2, "G"], ["r", 6, 9, 2, 4, "G"], ["r", 24, 9, 2, 4, "G"], ["r", 15, 26, 2, 6, "W"]
    ], [["r", 13, 18, 6, 1, "K"], ["r", 12, 17, 1, 1, "K"], ["r", 19, 17, 1, 1, "K"]]),
    // The group chat: speech bubbles, one typing.
    chat: [["r", 0, 0, 32, 32, "L"], ["b", 3, 4, 18, 11, "W"], ["r", 6, 15, 3, 3, "K"], ["r", 7, 15, 1, 2, "W"],
      ["r", 7, 9, 2, 2, "K"], ["r", 11, 9, 2, 2, "K"], ["r", 15, 9, 2, 2, "K"],
      ["b", 11, 17, 18, 11, "U"], ["r", 23, 28, 3, 3, "K"], ["r", 24, 27, 1, 3, "U"],
      ["r", 14, 21, 10, 1, "W"], ["r", 14, 23, 6, 1, "W"]],
    // Jordan the recruiter: quiff, enormous grin, suit and tie.
    recruiter: person("R", "N", "A", [
      ["r", 9, 5, 14, 4, "A"], ["r", 16, 3, 7, 3, "A"], ["r", 9, 5, 2, 6, "A"],
      ["b", 12, 16, 8, 4, "W"], ["r", 13, 26, 6, 2, "W"], ["r", 15, 26, 2, 6, "C"]
    ], []),
    // The newsletter: a newspaper.
    news: [["r", 0, 0, 32, 32, "C"], ["b", 4, 5, 24, 23, "P"], ["r", 6, 7, 20, 3, "K"],
      ["r", 6, 12, 9, 1, "S"], ["r", 6, 14, 9, 1, "S"], ["r", 6, 16, 9, 1, "S"], ["r", 6, 18, 7, 1, "S"],
      ["b", 17, 12, 9, 8, "Y"], ["r", 6, 22, 20, 1, "S"], ["r", 6, 24, 16, 1, "S"]],
    // The game icon: an envelope with a red "1" badge.
    envelope: [["b", 3, 8, 26, 18, "P"], ["l", 4, 9, 15, 18, "K"], ["l", 27, 9, 16, 18, "K"],
      ["l", 4, 24, 12, 16, "K"], ["l", 27, 24, 19, 16, "K"], ["b", 21, 3, 9, 9, "C"],
      ["r", 25, 5, 1, 5, "W"], ["r", 24, 6, 1, 1, "W"], ["r", 24, 10, 3, 1, "W"]],

    // ---- HyperMail Online chrome (the play screen's world) ----
    // Toolbar icons, 32x32.
    tArchive: [["b", 2, 6, 28, 7, "T"], ["b", 4, 12, 24, 17, "N"], ["b", 11, 16, 10, 5, "O"], ["r", 13, 18, 6, 1, "K"],
      ["r", 5, 13, 22, 1, "O"]],
    tSnooze: [["b", 3, 2, 9, 7, "Y"], ["b", 20, 2, 9, 7, "Y"], ["r", 8, 24, 3, 6, "K"], ["r", 21, 24, 3, 6, "K"],
      ["b", 5, 5, 22, 22, "C"], ["b", 8, 8, 16, 16, "W"], ["r", 15, 10, 2, 7, "K"], ["r", 16, 15, 6, 2, "K"],
      ["r", 23, 1, 6, 1, "I"], ["r", 27, 2, 1, 1, "I"], ["r", 26, 3, 1, 1, "I"], ["r", 25, 4, 1, 1, "I"], ["r", 24, 5, 6, 1, "I"]],
    tReply: [["b", 1, 7, 20, 15, "W"], ["l", 2, 8, 11, 15, "K"], ["l", 19, 8, 11, 15, "K"], ["r", 11, 13, 12, 6, "K"], ["r", 12, 14, 11, 4, "L"], ["r", 22, 8, 1, 16, "K"], ["r", 22, 9, 1, 14, "L"], ["r", 23, 9, 1, 14, "K"], ["r", 23, 10, 1, 12, "L"], ["r", 24, 10, 1, 12, "K"], ["r", 24, 11, 1, 10, "L"], ["r", 25, 11, 1, 10, "K"], ["r", 25, 12, 1, 8, "L"], ["r", 26, 12, 1, 8, "K"], ["r", 26, 13, 1, 6, "L"], ["r", 27, 13, 1, 6, "K"], ["r", 27, 14, 1, 4, "L"], ["r", 28, 14, 1, 4, "K"], ["r", 28, 15, 1, 2, "L"], ["r", 29, 15, 1, 2, "K"]],
    // Folder icons and the HyperMail logo, 16x16 (draw with size 16).
    fInbox: [["b", 1, 4, 14, 10, "I"], ["r", 2, 9, 4, 1, "K"], ["r", 10, 9, 4, 1, "K"], ["r", 6, 10, 4, 1, "K"], ["r", 6, 5, 4, 3, "W"]],
    fSnooze: [["b", 2, 2, 12, 12, "Y"], ["r", 7, 4, 2, 5, "K"], ["r", 8, 8, 4, 1, "K"]],
    fArchive: [["b", 1, 3, 14, 4, "T"], ["b", 2, 6, 12, 8, "N"], ["r", 6, 8, 4, 2, "K"]],
    fSent: [["b", 1, 4, 11, 9, "W"], ["l", 2, 5, 6, 9, "K"], ["l", 10, 5, 7, 8, "K"], ["r", 9, 9, 5, 2, "L"],
      ["r", 13, 7, 1, 6, "L"], ["r", 14, 8, 1, 4, "L"], ["r", 15, 9, 1, 2, "L"]],
    hmLogo: [["b", 0, 3, 13, 10, "W"], ["l", 1, 4, 6, 8, "K"], ["l", 11, 4, 7, 8, "K"],
      ["r", 11, 0, 4, 1, "K"], ["r", 10, 1, 4, 3, "Y"], ["r", 9, 4, 6, 2, "Y"], ["r", 12, 6, 3, 3, "Y"], ["r", 13, 9, 1, 3, "Y"],
      ["r", 9, 1, 1, 3, "K"], ["r", 8, 4, 1, 2, "K"], ["r", 15, 4, 1, 3, "K"], ["r", 11, 7, 1, 2, "K"], ["r", 14, 7, 1, 5, "K"]]
  };

  G.drawSprite = function (ctx, id, ox, oy, s) {
    const px = function (a, b, w, h, col) { ctx.fillStyle = PAL[col] || col; ctx.fillRect(ox + a * s, oy + b * s, w * s, h * s); };
    (G.SPRITES[id] || []).forEach(function (op) {
      if (op[0] === "b") { px(op[1], op[2], op[3], op[4], "K"); px(op[1] + 1, op[2] + 1, op[3] - 2, op[4] - 2, op[5]); }
      else if (op[0] === "r") px(op[1], op[2], op[3], op[4], op[5]);
      else if (op[0] === "l") {
        let x = op[1], y = op[2];
        const x2 = op[3], y2 = op[4], dx = Math.abs(x2 - x), dy = -Math.abs(y2 - y);
        const sx = x < x2 ? 1 : -1, sy = y < y2 ? 1 : -1;
        let err = dx + dy;
        for (;;) {
          px(x, y, 1, 1, op[5]);
          if (x === x2 && y === y2) break;
          const e2 = 2 * err;
          if (e2 >= dy) { err += dy; x += sx; }
          if (e2 <= dx) { err += dx; y += sy; }
        }
      }
    });
  };

  // A canvas of the sprite at a whole-number scale (crisp with image-rendering: pixelated).
  G.spriteCanvas = function (id, scale, size) {
    const c = document.createElement("canvas");
    c.width = c.height = (size || 32) * scale;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    G.drawSprite(ctx, id, 0, 0, scale);
    c.className = "sprite";
    return c;
  };
})();
