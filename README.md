# Inbox Zero Hero

Swipe your way to zero. Reply-all is coming. A workweek of email, one message at a time, by [MemoryLeak Games](https://memoryleakgames.com/).
Play it at **https://memoryleakgames.com/inbox-zero-hero/** on a computer or a phone.

## How it works
- Each message gets one of three answers: **Reply**, **Archive** or **Snooze**.
- Monday to Friday, about a minute a day. Each morning adds a rule: the boss, reply-all, fake urgent, meeting invites.
- A wrong call brings a follow-up. Reach 99 unread and you burn out. Reach Friday 5 PM and you get a job title.

| Swipe | Key | Action |
| --- | --- | --- |
| Right | → or D | Reply |
| Left | ← or A | Archive |
| Up | ↑ or W | Snooze |
| | Esc or P | Pause |

Your best score and earned titles are saved only in your browser.

## Run locally
Open `index.html` in a browser, or serve the folder with `python -m http.server 8000` and visit http://localhost:8000.
`node tools/sim.js` plays thousands of bot runs to check the difficulty. `python tools/make_images.py` re-renders the
link preview, home page card and icons (needs Microsoft Edge).
