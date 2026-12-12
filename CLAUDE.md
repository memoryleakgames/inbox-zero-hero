# Inbox Zero Hero

Studio-wide rules (stack, look, palette, tone, git) are in `../CLAUDE.md`. This file adds game-specific detail.
Repo `memoryleakgames/inbox-zero-hero` (launched 5 Dec 2026), served by GitHub Pages at https://memoryleakgames.com/inbox-zero-hero/.
`DESIGN.md` holds the design the owner approved on 5 Dec 2026 (full doc: https://claude.ai/artifact/Q54o7wmuvnzaTmxRqaToYC);
change it when the rules change. Writing review doc (all player-facing copy, generated from mail.js on 5 Dec 2026):
https://claude.ai/artifact/UUABse9tRrGY4doxvKiXcH

## Layout
Classic scripts sharing `window.IZH`; load order audio, sprites, mail, game, card, input, menus, main.
- `js/mail.js` – ALL player-facing writing: `CAST` (8 recurring senders), `MAIL` (message groups, each with the
  first day it can appear and its rule tag; a message is `[from, subject, body, action]`, action R/A/S), wrong-call
  `FOLLOWUPS` (keyed right action + action taken), snooze `RETURNS`, reply-all spawns, quick syncs, `WHY` (shown on a
  wrong call), `DAYS` (rule cards), `TITLES`. Bodies stay at 25 words or fewer.
- `js/sprites.js` – `PAL` and 32x32 shape lists (`b` outlined box, `r` rect, `l` line): one per cast id plus `envelope`
  (the icon). `IZH.spriteCanvas(id, scale)` draws at whole scales.
- `js/game.js` – the rules engine, no DOM: `IZH.TUNING` (all timing and counts), `new IZH.Run()`, `startDay()`,
  `tick(dt)`, `act("R"|"A"|"S")`, `titleFor()`, `dayEmoji()`.
- `js/card.js` – canvas pictures: `drawShare` (1080x1080 review card, studio look) and `drawPreview` (link preview / home
  card, both showing the HyperMail client via `drawClient`; keep it in step with the play screen's CSS).
- `js/main.js` – screens, swipe/keys/buttons, frame loop, pause, sharing. Console helpers: `IZH.debug.jump(day)`
  (0 = Monday), `.end()`, `.burnout()`, `.run()`.
- `tools/sim.js` – `node tools/sim.js` plays 300 bot runs per speed/accuracy and prints score, unread, burnout rate and
  titles. Re-run after changing `TUNING` or the title thresholds.
- `tools/make_images.py` – renders `images/social-card.png` (1200x630), `images/home-card.png` (1200x675) from
  `social/card.html` and `icons/` from `tools/icon.html` with headless Edge.

## Look (refit, 5 Dec 2026)
- Play screen = the game's world: **HyperMail Online**, a mid-90s dial-up mail client (`section.hm` in index.html,
  outside the studio window; `#app` is hidden while playing). Navy/teal chrome, gold bevelled toolbar, pixel font
  (Pixelify Sans) for chrome labels only; mail text and all numbers in Rubik (the pixel 8 reads as an S).
  Desktop: toolbar, folders (live counts), message list (next subjects), preview pane you swipe. Upright phone:
  folder strip, 3-row list, preview, toolbar at the bottom. 700x260: preview + toolbar column.
- Menus (start, rule, day end, review, file, pause) and the share card stay in the studio look.
- Only dial-up touch: the "You've received mail!" banner + chime (when an empty inbox fills, or after 10 s of quiet,
  at most every 20 s). The owner turned down a connecting screen, in-world endings and a speed meter.
- HyperMail sprites in sprites.js: `tArchive|tSnooze|tReply` (32), `fInbox|fSnooze|fArchive|fSent|hmLogo` (16; draw
  with `spriteCanvas(id, scale, 16)`).

## Rules worth knowing
- Every message has exactly one right action (snooze returns Mon–Wed accept reply or snooze). Precedence: boss >
  invites > reply-all and URGENT > basics. Boss messages inside the reply-all/URGENT groups have action R.
- Wrong call → a follow-up to the TOP of the inbox (same sender, same right action). Exceptions: replying to a
  reply-all spawns three archive-me messages instead; archiving an invite spawns a nudge (top) and a quick sync.
- Snoozed mail: Mon–Wed it returns next morning; from Thursday it returns 12 s later, angry, reply only.
- Basic messages must be sortable from the subject alone: reply subjects end in "?", snooze subjects say when
  (later, no rush, next month), archive subjects are neither. Keep that true when adding mail.
- Monday can't burn out (`TUNING.SAFE_DAYS`). Pace is tuned so a ~4 s/card player finishes the week (`node tools/sim.js`).
- Rule-group messages only appear from their day; everything else is shuffled across the week.
- Saved data: `localStorage` keys `izh.best`, `izh.titles`. Sound, text size and so on are in the shared `ml.settings`
  (`izh.muted` is only read once, to carry an old mute over).
- Controls follow the studio standard: `js/input.js` is a copy of `site/brand/input.js`, and `js/menus.js` (the same file
  in every game that has it) adds How to play, Settings, full screen and the Large/TV zoom (`--ml-zoom`). Controller:
  D-pad or stick left/up/right = archive/snooze/reply, Start pauses, Select is How to play. It pauses when the window
  loses focus or the controller unplugs. Menu buttons sit in even columns so D-pad moves are predictable.
- Short screens: every screen's main button must show at 700x260 under the arcade bar (tested; the play screen puts
  the buttons in a right-hand column, rule/day-end/review screens put buttons in a side column).
- Local server: launch config `inbox-zero-hero` (port 8180) in `memoryleakgames/.claude/launch.json` serves the
  studio folder, so the game is at http://localhost:8180/inbox-zero-hero/.
