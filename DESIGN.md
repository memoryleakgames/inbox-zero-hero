# Inbox Zero Hero – design (approved 5 Dec 2026)

Full design doc: https://claude.ai/artifact/Q54o7wmuvnzaTmxRqaToYC. This is the short version kept with the code.

*Swipe your way to zero. Reply-all is coming.*

## Shape
- A beige dial-up mail program ("You've received mail!") full of modern problems. Deliberately not Click-o-Mania's
  desktop: a different window, a whole week, cards instead of a board.
- One message on screen. Reply (swipe right, → or D), Archive (left, ← or A), Snooze (up, ↑ or W). Buttons do the same.
- Monday 9 AM to Friday 5 PM, about 75 s of real time a day, ~6–7 minutes a run. Mail arrives on its own, faster each
  day; unread carries over. Monday is a warm-up: no burnout. (Slowed on 5 Dec 2026 after the owner's playtest: tuned
  for a player taking ~4 s a card, who now reaches Friday; zero unread needs ~2 s a card.)

## Rules (one new rule a day; they stack)
- Mon basics, one question: does it need you? Now → reply; someday → snooze (it returns next morning, when you may
  reply or snooze again); never → archive. The subject line carries the answer: reply subjects are questions to you,
  snooze subjects say "later" (no rush, next month), archive subjects are FYIs, newsletters and notifications. The
  body is the joke, not the clue. The buttons repeat it ("needs you: now / someday / never").
- Tue: anything from the boss gets a reply. Wed: replying to a reply-all spawns three more; archive it.
- Thu: URGENT means nothing unless it's the boss (archive); snoozed mail returns the same day, angrier: reply.
- Fri: reply to accept invites; archiving one breeds a quick sync and a nudge. 4 PM rush.
- Precedence: boss > invites > reply-all and URGENT > basics.

## Scoring and endings
- Mail is the only currency: a wrong call adds a follow-up to the top of the inbox. 99 unread = burnout.
- 10 points a right call; x2 after 5 in a row, x3 after 10; hesitating 4 s with mail waiting ends the streak.
- Speed is the skill: Thu/Fri mail outpaces comfortable reading. Message order is shuffled each run; only rule
  messages wait for their day, so the best jokes are spread across the week.
- Friday 5 PM: one of 7 titles by unread and accuracy; zero unread = Inbox Zero Hero (rare). Burnout: one title per day.
  Earned titles kept in a "performance file".

## Content, look, sharing
- ~200 messages (25 words or fewer), a cast of 8 with 32x32 code-drawn avatars, coloured initials for everyone else.
  Owner reviews all writing in a Claude review doc before launch. No real brands or people.
- HTML/CSS window and cards (canvas only for avatars and pictures). Coral and sunny. Synthesized sounds, remembered mute.
- Share: auto-reply text + one emoji per day + link (share sheet on phones, clipboard on desktop); 1080x1080
  performance-review image card; one fixed 1200x630 link preview.
- Touch, mouse, keyboard; installable; main buttons visible at 700x260. Cloudflare page views only.

## Not in the first version
A daily seeded inbox, leaderboards, accounts, per-title pages, more weeks.

## Refit (5 Dec 2026)
Play area became HyperMail Online, a full-screen mid-90s dial-up mail client (studio rule: brand on the frame, a
world in the play area). Rules and tuning unchanged. Details in CLAUDE.md under "Look".
