/* Inbox Zero Hero – synthesized sounds (Web Audio, no files). Sound and volume come from the shared Settings. */
(function () {
  "use strict";
  const G = (window.IZH = window.IZH || {});
  let ac = null, out = null, muted = false, vol = 0.8, lastChime = 0;

  function ctx() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      out = ac.createGain(); out.gain.value = vol / 0.8; out.connect(ac.destination); // 0.8 (the default) plays as designed
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }

  function tone(freq, start, dur, type, vol, slideTo) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + start;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + dur + 0.02);
  }

  // A short burst of filtered noise (the swipe whoosh).
  function noise(start, dur, vol, from, to) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + start;
    const len = Math.max(1, Math.floor(a.sampleRate * dur));
    const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = buf; f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(out);
    src.start(t); src.stop(t + dur + 0.02);
  }

  function play(fn) { return function () { if (!muted) fn.apply(null, arguments); }; }

  G.sound = {
    get muted() { return muted; },
    setMuted: function (m) { muted = !!m; },
    setVolume: function (v) { vol = v; if (out) out.gain.value = v / 0.8; },
    unlock: function () { if (!muted) tone(1, 0, 0.01, "sine", 0.0002); },
    click: play(function () { tone(880, 0, 0.04, "square", 0.04); }),
    // New mail: a two-note chime, at most a few times a second.
    chime: play(function () {
      const now = Date.now(); if (now - lastChime < 350) return; lastChime = now;
      tone(988, 0, 0.09, "triangle", 0.05); tone(1319, 0.08, 0.14, "triangle", 0.05);
    }),
    whoosh: play(function (dir) {
      noise(0, 0.16, 0.12, dir === "S" ? 900 : 1600, dir === "S" ? 3000 : 500);
    }),
    right: play(function (mult) { tone(660 + 110 * (mult - 1), 0, 0.06, "square", 0.035); }),
    wrong: play(function () { tone(140, 0, 0.22, "sawtooth", 0.05, 90); }),
    dialup: play(function () {
      [[1200, 0], [2100, 0.12], [1300, 0.24], [2400, 0.3], [980, 0.42], [1800, 0.5]].forEach(function (n) {
        tone(n[0], n[1], 0.1, "square", 0.022, n[0] * 1.3);
      });
      tone(350, 0.65, 0.4, "sawtooth", 0.018, 2200);
    }),
    gotMail: play(function () {
      [[784, 0], [1175, 0.14]].forEach(function (n) { tone(n[0], n[1], 0.22, "triangle", 0.08); });
    }),
    dayEnd: play(function () {
      [[523, 0], [659, 0.1], [784, 0.2]].forEach(function (n) { tone(n[0], n[1], 0.16, "square", 0.05); });
    }),
    tada: play(function () {
      [[523, 0], [659, 0.09], [784, 0.18], [1047, 0.3]].forEach(function (n) { tone(n[0], n[1], 0.18, "square", 0.06); });
      tone(1047, 0.3, 0.5, "triangle", 0.07);
    }),
    flatline: play(function () {
      tone(880, 0, 0.08, "sine", 0.06); tone(880, 0.35, 0.08, "sine", 0.06); tone(880, 0.7, 1.4, "sine", 0.06);
    })
  };
})();
