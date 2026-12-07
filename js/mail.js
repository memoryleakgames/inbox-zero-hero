/* Inbox Zero Hero – ALL player-facing writing lives in this file.
   Classic script: everything hangs off window.IZH.

   A message is [from, subject, body, right action]. Actions: "R" reply, "A" archive, "S" snooze.
   `from` is a cast id (see CAST) or a plain sender name, which gets coloured initials instead of an avatar.
   Bodies stay at 25 words or fewer so they fit a sideways phone.
   Each group in MAIL has the first day (1 = Monday) its messages can turn up and the rule it tests. */
(function () {
  "use strict";
  const G = (window.IZH = window.IZH || {});

  // The recurring cast. Each has a 32x32 avatar in sprites.js under the same id.
  G.CAST = {
    boss: { name: "Diane Whitlock", role: "Your boss" },
    gary: { name: "Gary Pruitt", role: "Facilities" },
    hr: { name: "People Team", role: "HR" },
    it: { name: "IT Helpdesk", role: "IT" },
    mum: { name: "Mom", role: "Mom" },
    chat: { name: "The Group Chat", role: "Group chat digest" },
    recruiter: { name: "Jordan Vale", role: "Talent Partner" },
    news: { name: "The Daily Hustle", role: "A newsletter you never signed up for" }
  };

  G.MAIL = {
    // ---- Monday onward: the basics ----
    reply: { day: 1, tag: "", list: [
      ["Priya (Design)", "Got the logo file?", "Do you have the final logo file? Not final_final. The real one. final_FINAL_v3.", "R"],
      ["Kevin (Accounting)", "Which morale?", "Your receipt says \"snacks (morale).\" Can you tell me which morale, specifically?", "R"],
      ["mum", "Are you alive?", "Haven't heard from you since Sunday. Your father wants to know if your phone still works. Reply so I can stop worrying.", "R"],
      ["Tom (Sales)", "Can you send me that thing?", "You know the thing. From the meeting. The thing we said we'd send. Can you send it?", "R"],
      ["Noor (Product)", "Your opinion?", "Do we call it a dashboard or a hub? Leadership is split. You are the tiebreaker. No pressure.", "R"],
      ["Your landlord", "Can you be home Thursday?", "Can the furnace person come Thursday between 8 AM and 6 PM? Please confirm you'll stay home all day.", "R"],
      ["Sam (Marketing)", "Real salad?", "Potluck Friday. You're down for \"a salad.\" Can you confirm it's a real salad and not chips in a bowl?", "R"],
      ["it", "Ticket #40117: what's weird?", "You reported \"the computer is being weird.\" Can you describe the weird? Please be specific.", "R"],
      ["Lee (Legal)", "Can you sign page 14?", "Can you sign page 14? And 15. And initial pages 3, 7 and 22. The pen icon is the little pen.", "R"],
      ["mum", "Coming for Christmas?", "Are you coming for Christmas or is it the in-laws this year? I need to know how many potatoes. Be honest.", "R"],
      ["Priya (Design)", "Too playful?", "Is this font too playful for a funeral home? Asking for a funeral home.", "R"],
      ["Old roommate", "Got my Discman?", "Do you still have my Discman? No judgment. I just want it back. There's a burned CD of mine in it.", "R"],
      ["Kevin (Accounting)", "Which cost code?", "Is the team pizza \"training\" or \"client entertainment\"? The client was us.", "R"],
      ["Your dentist", "Want Monday 7:40 AM?", "We have a cancellation at 7:40 AM Monday. Would you like it? We know you've been avoiding us.", "R"],
      ["Noor (Product)", "Does this make sense?", "Does \"we are pivoting to a pivot\" make sense to you? Leadership wrote it. I need a second opinion.", "R"],
      ["chat", "Reunion: yes or no?", "College Friends: \"@you are we doing the reunion or not, we need a yes or no\" and 41 other messages.", "R"],
      ["Tom (Sales)", "Vegetarian?", "The client wants to know if you're vegetarian, vegan or \"just going through something.\" I need it for the reservation.", "R"],
      ["Book club", "Did you read the book?", "Did you finish the book? Did you start the book? Do you know which book? Asking for attendance.", "R"],
      ["Sam (Marketing)", "Can you send a headshot?", "Can you send a headshot for the website? A recent one, please, not you on a beach in 2009.", "R"],
      ["mum", "Did I break the internet?", "How do I make the internet bigger. Everything is very small today. Did I break it.", "R"],
      ["Priya (Design)", "Blue or blue?", "Option A is blue. Option B is a slightly different blue. Which one? Please don't say \"either.\"", "R"],
      ["Package depot", "Which day works for you?", "We tried to deliver your package but you were \"not home.\" (You were home.) Which day works instead?", "R"],
      ["Lee (Legal)", "Did you agree to this?", "Did you click \"I agree\" on the new terms for the office coffee machine? Legal needs to know.", "R"],
      ["Kevin (Accounting)", "26 hours?", "Your timesheet says you worked 26 hours on Tuesday. Is that a typo or a cry for help?", "R"],
      ["Dad", "Which light is the internet?", "Which of the blinking lights is the internet one? Your mother says green. I also say green. Please advise.", "R"],
      ["Noor (Product)", "Can you own this?", "Can you own the onboarding doc? \"Own\" means write it, update it and feel responsible for it forever.", "R"],
      ["Tom (Sales)", "Fwd: Fwd: can you answer this?", "Can you answer the client's question at the bottom of this? You'll need to scroll. A lot.", "R"],
      ["Neighbor (Apt 3)", "When can you pick it up?", "I have your package. It has been here nine days. It is making a noise. When can you pick it up?", "R"],
      ["Sam (Marketing)", "Caption?", "Can you write a caption for the team photo? Something fun but on brand but also not cringe.", "R"],
      ["Wedding friend", "RSVP by Friday?", "Can you RSVP by Friday? Plus one or no plus one? Any allergies? Also, would you do a reading?", "R"],
      ["Priya (Design)", "Where's The Hive?", "Which meeting room is \"The Hive\"? The one with the beanbag or the one with the broken beanbag?", "R"],
      ["it", "When can you return it?", "When can you return your old laptop? Our records show you have three. Please explain the third one.", "R"],
      ["Kevin (Accounting)", "4 miles to the printer?", "You claimed 4 miles for \"walking to the printer.\" I admire it, but I need it explained.", "R"],
      ["mum", "Is this a nice picture?", "Is this a nice picture of me for my profile? Your aunt says I look \"like a hostage.\" Be honest.", "R"],
      ["Noor (Product)", "Can you name this?", "Can you name the new feature by noon? It saves things. That's all it does. Make it sound exciting.", "R"],
      ["Lee (Legal)", "Yes or no?", "Is the word \"revolutionary\" in our ad a promise? Yes or no. I'll know if you hesitate.", "R"]
    ] },

    archive: { day: 1, tag: "", list: [
      ["news", "This week in hustle", "10 morning routines of people who wake up at 4 AM, and why you should feel bad about yours.", "A"],
      ["hr", "FYI: fire drill", "There will be a fire drill at 2 PM. It is a drill. Please do not take your monitor.", "A"],
      ["Office Manager", "FYI: fridge cleanout", "The fridge will be emptied Friday. This includes the yogurt labeled \"DO NOT TOUCH (I'M WATCHING).\"", "A"],
      ["it", "FYI: Wi-Fi maintenance", "The Wi-Fi will be off Saturday from 2 to 4 AM. Please plan your Saturday 2 to 4 AM accordingly.", "A"],
      ["news", "You won't believe #7", "8 side hustles you can start tonight with only a laptop, a dream and no free time.", "A"],
      ["chat", "48 new messages", "College Friends: 48 new messages. Mostly photos of someone's dog, and arguments about the dog.", "A"],
      ["Tom (Sales)", "FYI", "Just so you know, I know. No action needed. I just wanted you to know that I know.", "A"],
      ["hr", "Wellness Wednesday", "This week's wellness tip: drink water. Please do so on your own time.", "A"],
      ["Shopping Club", "Your receipt", "Thanks for buying one (1) phone charger. Here are 40 other phone chargers you might like.", "A"],
      ["news", "Sleep is a scam (a thread)", "Our founder thinks so. Read his 4,000-word thread, now as an email.", "A"],
      ["Noor (Product)", "FYI: notes from today", "Attached: notes from today's meeting. Summary: we agreed to have another meeting.", "A"],
      ["Streaming service", "We miss you", "It's been 12 days since you finished a show. Here's a show you started in 2019.", "A"],
      ["hr", "Handbook update", "We've updated the handbook. Page 212 now says \"fun\" instead of \"mandatory fun.\" Nothing else changed.", "A"],
      ["Your bank", "Your statement is ready", "Your statement is ready. It's not great. We thought you should hear it from us.", "A"],
      ["Old school", "Class of '04 newsletter", "Catch up with classmates! Darren has a boat now. Darren would like you to know about the boat.", "A"],
      ["Priya (Design)", "Out of office", "I'm out of the office until Monday. For urgent design questions, please wait until Monday.", "A"],
      ["it", "Phishing test results", "Thanks for taking part in our phishing test. You passed! Or you didn't open it. We can't tell.", "A"],
      ["Fitness app", "Your week", "You walked 1,204 steps this week. Most of them to the fridge. Keep it up!", "A"],
      ["news", "Morning briefing", "Today: why millennials are killing the napkin industry, part 9.", "A"],
      ["Office Manager", "FYI: parking lot", "The parking lot is being repaved next week. You don't have a car. This is just for your information.", "A"],
      ["Kevin (Accounting)", "Thanks!", "Thanks! No need to reply to this thanks. Or to the thanks for the thanks.", "A"],
      ["Social network", "People you may know", "We found 14 people from your old job you'd rather not know. Connect now!", "A"],
      ["hr", "Birthday!", "Please join us in wishing Lee a happy birthday! There's cake in the kitchen until it's gone, which was two minutes ago.", "A"],
      ["Airline", "Your miles", "You have 312 miles. That's enough for 0.04 flights or one small bag of pretzels.", "A"],
      ["chat", "Family chat", "Family Chat: 17 new messages. Uncle Rob has forwarded a video called \"MUST WATCH!!\" It is 40 minutes long.", "A"],
      ["Sam (Marketing)", "FYI: new brand color", "Our brand color is now \"Optimism Teal.\" It's the old teal. Please update nothing.", "A"],
      ["news", "Lessons from one almond", "This CEO eats one almond a day. Here's what it taught him about leadership.", "A"],
      ["Recycling team", "FYI: yogurt cups", "Please rinse your yogurt cups. You know who you are. We know who you are.", "A"],
      ["Lee (Legal)", "No action needed", "Our lawyers have reviewed the office playlist. It is legally fine but emotionally questionable.", "A"],
      ["Delivery app", "Your order was delivered", "Your 11:48 PM fries were delivered. Rate them, so we can judge you.", "A"],
      ["it", "Update complete", "Your computer has updated successfully. Nothing looks different. Everything is different.", "A"],
      ["Photo cloud", "Storage almost full", "Your storage is 99% full of blurry photos of the same sunset. Upgrade, or delete a sunset.", "A"],
      ["Noor (Product)", "Roadmap (read-only)", "Here's the roadmap. It's read-only, so nobody can change it, including the people who need to.", "A"],
      ["Gym", "We miss you!", "Your last visit was in March. Your membership has been paying us faithfully ever since. Thank you.", "A"],
      ["hr", "FYI: new hire", "Please welcome Josh to the team! Josh likes hiking, \"good vibes\" and changing your printer settings.", "A"],
      ["news", "The 4 AM club", "The 5 AM club is now the 4 AM club. Here's how to wake up before your anxiety does.", "A"],
      ["Phone company", "Your bill", "Your bill is ready. You are still paying for a voicemail box you set up in 2006.", "A"],
      ["Kevin (Accounting)", "Office lottery results", "We did not win the office lottery. Please return to your desks.", "A"]
    ] },

    snooze: { day: 1, tag: "", list: [
      ["Noor (Product)", "Let's revisit next quarter", "Let's park the website redesign until Q3. Or Q4. Let's put a pin in the pin.", "S"],
      ["Tom (Sales)", "No rush", "Whenever you get a chance, no rush at all, could you look at this 60-page deck? Sometime this year.", "S"],
      ["mum", "Next summer (no rush)", "Thinking about a family vacation NEXT summer. No need to answer now. Just start thinking about it. Gently. For months.", "S"],
      ["Priya (Design)", "Ideas for later", "Not urgent: I have some thoughts about the font on the fire exit signs. Let's chat sometime.", "S"],
      ["hr", "Annual review (next month)", "Your annual review is next month. Start reflecting on your year. Not now, obviously. But soon.", "S"],
      ["Old roommate", "Dinner sometime", "We should get dinner sometime! Let's both say \"sometime\" and both mean it.", "S"],
      ["Lee (Legal)", "No rush: signature policy", "When you have a minute, I'd love your thoughts on the new email signature policy. It's long.", "S"],
      ["Kevin (Accounting)", "Budget for next year", "Starting to think about next year's budget. No numbers yet. Mostly feelings. Let's talk in a few weeks.", "S"],
      ["Book club", "Next month's book", "Next month we're reading a 900-page novel about whaling. Plenty of time. Ha ha.", "S"],
      ["Noor (Product)", "Brainstorm (eventually)", "Want to brainstorm the 2030 vision at some point? Bring a blue-sky mindset and snacks.", "S"],
      ["Your landlord", "Lease renewal (in five months)", "Your lease ends in five months. Let's discuss renewal when it gets closer. Spoiler: it's going up.", "S"],
      ["Sam (Marketing)", "Spring campaign (in January)", "Can we sync on the spring campaign in January? Putting it out there now so it lives in your head.", "S"],
      ["Dad", "Your old room (at Christmas)", "Your mother wants to turn your old room into a gym. No hurry. We'll discuss it at Christmas.", "S"],
      ["it", "Upgrade later", "A new operating system is available. Upgrade whenever you like. It will remind you every 4 minutes.", "S"],
      ["Priya (Design)", "Coffee in the new year", "Coffee sometime? No agenda. Well, a small agenda. Let's find a date in the new year.", "S"],
      ["Tom (Sales)", "An idea for 2030", "Big idea for 2030. Too early to discuss. Just planting a seed. Water it later.", "S"],
      ["Wedding friend", "Save the date (next September)", "Save the date: next September! Formal invitation to follow. Start saving now (financially).", "S"],
      ["Noor (Product)", "Retro (next month)", "Let's do a real retro on the launch next month, once we've all stopped crying.", "S"],
      ["Your dentist", "Checkup (in six months)", "Your checkup is due in six months. We'll remind you. And remind you. And remind you.", "S"],
      ["Kevin (Accounting)", "Year-end (not yet)", "Year-end is coming. Not yet. But it's coming. Like a tide.", "S"],
      ["hr", "Training (by end of quarter)", "Please complete \"Email Etiquette 101\" by the end of the quarter. It's four hours. Of slides.", "S"],
      ["Old school", "Reunion (next year)", "Our 25-year reunion is next year! Start preparing a flattering version of your life now.", "S"],
      ["Lee (Legal)", "Contract renewal (March)", "The cleaning contract renews in March. Let's look at it in February. Set a reminder. Or snooze this.", "S"],
      ["Sam (Marketing)", "Blog post (no deadline)", "Would you write a blog post about \"a day in your life\"? No deadline. Your life can wait.", "S"],
      ["mum", "Cousin's party (in April)", "Your cousin's engagement party is in April. I'll send details when it gets closer. Wear something with sleeves.", "S"],
      ["Priya (Design)", "Moodboard (no rush)", "I started a moodboard for next year's offsite. It's mostly beige. Take a look when you have a sec, no rush.", "S"]
    ] },

    // ---- Tuesday onward: the boss always gets a reply ----
    boss: { day: 2, tag: "boss", list: [
      ["boss", "k", "k", "R"],
      ["boss", "FYI", "FYI the all-hands has moved to 3. No need to reply.", "R"],
      ["boss", "Thoughts?", "Thoughts?", "R"],
      ["boss", "Fwd: newsletter", "Fwd: 10 habits of great leaders. Saw this and thought of you. Not in a bad way. Mostly.", "R"],
      ["boss", "Next quarter", "Let's revisit your promotion next quarter. Or the one after. Let me know you got this.", "R"],
      ["boss", "Quick one", "Quick one: can you do a slow one? Big deck, due Friday. Thanks!!", "R"],
      ["boss", "Sent from my phone", "can u look at tht thing from tues. sorry typos sent from phone in car not driving", "R"],
      ["boss", "?", "?", "R"],
      ["boss", "Great work!", "Great work on the thing! Which thing? You know. The good one.", "R"],
      ["boss", "Per our chat", "Per our chat, I've decided to circle back to the idea of maybe touching base. Agreed?", "R"],
      ["boss", "Out of office", "I'm out of the office but still checking email constantly. Please reply so I feel useful.", "R"],
      ["boss", "Can you hop on?", "Can you hop on a call? No, not now. Yes, now. Let me know.", "R"],
      ["boss", "Weekend", "Enjoy your weekend! Also, small thing, can you look at the numbers on Saturday?", "R"],
      ["boss", "Re: Re: Re: ok", "ok", "R"],
      ["boss", "Love this", "Love this! Can you make it completely different?", "R"],
      ["boss", "Team photo", "Team photo at 4. Wear a shirt in \"brand teal.\" Reply to confirm you own a teal shirt.", "R"],
      ["boss", "Got a sec?", "Got a sec? Nothing bad. Probably. Let me know when.", "R"],
      ["boss", "Article", "Interesting read about the four-day week. Not for us. Just interesting. Thoughts?", "R"],
      ["boss", "Calendar", "Why is your Thursday afternoon blocked as \"focus time\"? What are you focusing on? Asking supportively.", "R"],
      ["boss", "Typo", "Small typo on slide 4. Slide 4 is the title slide.", "R"],
      ["boss", "Team name", "We need a team name. I was thinking \"The Disruptors.\" Please reply with enthusiasm.", "R"],
      ["boss", "Lunch", "Lunch is on me Friday! Within reason. Sandwiches. Reply with your sandwich.", "R"],
      ["boss", "Fwd: Fwd: see below", "See below.", "R"],
      ["boss", "Feedback", "I have some feedback on your feedback. Let's discuss my feedback on your feedback on my feedback.", "R"],
      ["boss", "Team newsletter", "I've started a team newsletter! Issue one is attached. It's mostly about me. Thoughts welcome.", "R"],
      ["boss", "Away next week", "Away next week. Please don't contact me unless it's urgent, important, or anything else.", "R"]
    ] },

    // ---- Wednesday onward: never reply to a reply-all (archive it), unless it's the boss ----
    all: { day: 3, tag: "all", list: [
      ["gary", "Who took my stapler", "Whoever took the good stapler from desk 4B: I am not angry. I am disappointed.", "A"],
      ["gary", "Parking lot lights", "Someone has left their lights on. It's a blue car. Or green. A car.", "A"],
      ["hr", "Welcome our new hires!", "Please welcome our 14 new hires! Do not reply-all to say welcome. Please.", "A"],
      ["Kevin (Accounting)", "Farewell drinks", "My farewell drinks are Friday! I'm not leaving. It was a test. Who's coming?", "A"],
      ["gary", "Cake in kitchen", "Cake in the kitchen. Update: no cake in the kitchen. Update: crumbs.", "A"],
      ["Tom (Sales)", "Congrats team!", "Congrats on the big win, everyone! What did we win? Reply-all to find out.", "A"],
      ["gary", "Test", "Test. Please ignore. Testing the everyone list. It works.", "A"],
      ["hr", "Holiday party theme", "Which theme: \"Winter Wonderland\" or \"Mandatory Fun\"? Reply to HR only. HR only. HR.", "A"],
      ["gary", "Lost: one glove", "Lost one glove, left hand. If found, please reply-all so everyone knows it's handled.", "A"],
      ["Sam (Marketing)", "Oops, wrong list", "Sorry, everyone. That last email about my rash was meant for my partner.", "A"],
      ["gary", "Microwave etiquette", "Whoever microwaved fish at 12:02: the building would like a word.", "A"],
      ["Noor (Product)", "Unsubscribe", "Unsubscribe.", "A"],
      ["gary", "Printer on 3", "The printer on 3 is jammed. It's been jammed since 2019. Just keeping everyone informed.", "A"],
      ["it", "Re: Re: Re: Stop replying all", "Please stop replying all to say \"stop replying all.\" You are part of it.", "A"],
      ["gary", "Fire alarm?", "Was that the fire alarm or the coffee machine? Asking all 412 of you.", "A"],
      ["Lee (Legal)", "Disclaimer", "This email may contain confidential information. It doesn't. But it may.", "A"],
      ["gary", "Happy Wednesday!", "Happy Wednesday! Halfway there! Just thought everyone should hear it from me.", "A"],
      ["hr", "Re: Welcome our new hires!", "Welcome!!! Welcome! Welcome to the team! Welcome! (46 replies)", "A"],
      ["chat", "Reunion dates (reply all)", "Can everyone reply with the dates they're free in March? Reply all so we can all see. All of us.", "A"],
      ["gary", "Who's in the meeting room", "Someone's in The Hive and I booked it. I can see you. Through the glass.", "A"],
      ["gary", "Sorry", "Sorry for all the reply-alls. Let's all agree to stop. Reply-all if you agree.", "A"],
      ["boss", "Team: quick update", "Big news coming Friday. Everyone, please reply to confirm you've read this.", "R"],
      ["boss", "Well done, all", "Well done, all, on a great quarter! Reply with one word for how you feel.", "R"],
      ["boss", "Reply-all etiquette", "A reminder not to reply-all. Please reply-all to confirm you understand.", "R"]
    ] },

    // ---- Thursday onward: URGENT isn't, unless it's the boss ----
    urgent: { day: 4, tag: "urgent", list: [
      ["it", "URGENT: password expires", "URGENT!!! Your password expires in 90 days. Act now. Or in 89 days.", "A"],
      ["hr", "URGENT!!! Bagels", "URGENT!!! There are bagels in the kitchen. Or there were. This is now historical information.", "A"],
      ["news", "URGENT: last chance", "URGENT: Last chance to save 40% on our course \"Hustle Harder.\" Last chance until tomorrow's last chance.", "A"],
      ["recruiter", "URGENT opportunity!!", "URGENT!! A role I think you'd be perfect for: junior intern, unpaid, 3-hour commute. Can you chat today?", "A"],
      ["gary", "URGENT: parking lot", "URGENT!!! The parking lot gate is stuck open. Everyone is free. Chaos. No action needed.", "A"],
      ["Tom (Sales)", "URGENT!!! read now", "URGENT!!! Did you see the client's new logo? It's a different shade. Huge if true.", "A"],
      ["it", "URGENT: unusual sign-in", "URGENT: An unusual sign-in was detected. It was you. On your computer. Carry on.", "A"],
      ["mum", "URGENT", "URGENT. Did you see the photo of the cat? I sent it yesterday. It's very good.", "A"],
      ["Shopping Club", "URGENT: your cart misses you", "URGENT: You left one sock in your cart. It's lonely. It's urgent.", "A"],
      ["Sam (Marketing)", "URGENT: please read", "URGENT: Please read our tone of voice guide (98 pages) before 5 PM. It's mostly about exclamation points!", "A"],
      ["hr", "URGENT: engagement survey", "URGENT!!! The engagement survey closes in three weeks. Your engagement is urgent to us.", "A"],
      ["recruiter", "URGENT: open to work?", "URGENT!! Are you open to new opportunities? Asking urgently, for the fourth time this week, with a new job title.", "A"],
      ["it", "URGENT: restart required", "URGENT: Please restart your computer. Then again. Have you tried turning it off and leaving?", "A"],
      ["Noor (Product)", "URGENT!!", "URGENT!! Huge news: we're changing the button from blue to slightly bluer. Thoughts by never.", "A"],
      ["news", "URGENT: you drink coffee wrong", "URGENT: Our experts say you've been drinking coffee wrong. Watch our 40-minute video to fix it.", "A"],
      ["Kevin (Accounting)", "URGENT: receipts", "URGENT: Please submit last March's receipts. It's been urgent since last March.", "A"],
      ["chat", "URGENT!!!!", "College Friends: \"URGENT!!!! what was that bar with the sticky floor called\" and 63 replies.", "A"],
      ["Lee (Legal)", "URGENT: plant policy", "URGENT: The office plant policy has changed. Plants may no longer have names. Please file for your records.", "A"],
      ["gary", "URGENT!!! Glove update", "URGENT!!! Still looking for my left glove. Week three. Morale is low.", "A"],
      ["Delivery app", "URGENT: hungry?", "URGENT: It's 11 AM. You might be hungry. We're as worried as you are.", "A"],
      ["it", "URGENT: confirm you are human", "URGENT: Please confirm you are a human by replying \"I am a human.\" This is definitely not a test.", "A"],
      ["boss", "URGENT", "URGENT. Call me. Actually, email me. Actually, reply here.", "R"],
      ["boss", "URGENT: numbers", "URGENT: I need the numbers by 3. Which numbers? The important ones. Confirm.", "R"],
      ["boss", "URGENT (sort of)", "URGENT (sort of). Do we have a team mascot? Should we? Reply with your gut.", "R"]
    ] },

    // ---- Friday: reply to accept invites; archiving one breeds a quick sync ----
    invite: { day: 5, tag: "invite", list: [
      ["Noor (Product)", "Invite: Quick sync", "Fri 4:30 PM, 60 min. A quick sync to discuss whether we need a quick sync.", "R"],
      ["hr", "Invite: Fun committee", "Fri 3 PM. Fun committee planning meeting. Attendance is optional but will be noticed.", "R"],
      ["Tom (Sales)", "Invite: Pre-meeting", "Fri 2 PM. A pre-meeting to prepare for the 2:30 meeting about the 3 PM meeting.", "R"],
      ["Kevin (Accounting)", "Invite: Budget walkthrough", "Fri 4 PM, 2 hours. Walking through the budget line by line. Bring snacks. Expense the snacks.", "R"],
      ["Priya (Design)", "Invite: Design review", "Fri 11 AM. Reviewing the slightly different blue. Please come with opinions about blue.", "R"],
      ["boss", "Invite: Catch-up", "Fri 4:55 PM. Quick catch-up. Nothing to worry about. Bring a notebook.", "R"],
      ["Sam (Marketing)", "Invite: Brainstorm", "Fri 10 AM. No idea is a bad idea. Except last week's. Cameras on, energy up.", "R"],
      ["Lee (Legal)", "Invite: Compliance training", "Fri 1 PM, 3 hours. Mandatory. Lunch not provided, but discussed in detail.", "R"],
      ["it", "Invite: Password workshop", "Fri 12 PM. Learn to make better passwords. Bring your current password so we can check it.", "R"],
      ["Noor (Product)", "Invite: Retro on the retro", "Fri 3:30 PM. Last week's retro didn't go well. Let's retro it.", "R"],
      ["gary", "Invite: Glove search party", "Fri 12:30 PM, parking lot. A search party for my glove. Safety vests provided.", "R"],
      ["hr", "Invite: Wellness hour", "Fri 4 PM. A mandatory hour of relaxing. Relaxation will be measured.", "R"],
      ["Tom (Sales)", "Invite: Pipeline review", "Fri 9 AM. Reviewing the pipeline. The pipeline is a spreadsheet with feelings.", "R"],
      ["Priya (Design)", "Invite: Font party", "Fri 2 PM. Font party! We're picking a font. It's a party because we said so.", "R"],
      ["boss", "Invite: 1:1", "Fri 5 PM to 5:30 PM. Just a 1:1. Totally normal time for it. See you there.", "R"],
      ["Kevin (Accounting)", "Invite: Expenses Q&A", "Fri 11:30 AM. Open Q&A about expenses. Questions about the \"snacks (morale)\" line are welcome.", "R"],
      ["Sam (Marketing)", "Invite: Team-building", "Fri 3 PM. A team-building escape room. It's the meeting room with the door locked.", "R"],
      ["Noor (Product)", "Invite: Alignment session", "Fri 1:30 PM. Aligning on alignment. Come aligned.", "R"],
      ["Lee (Legal)", "Invite: Read the terms together", "Fri 10:30 AM. We'll read the coffee machine terms out loud. Together. All 41 pages.", "R"],
      ["hr", "Invite: Exit interview (not yours)", "Fri 2:30 PM. You've been invited to someone else's exit interview. We think it's a mistake. Please accept.", "R"],
      ["it", "Invite: Laptop handoff", "Fri 9:30 AM. Bring all three laptops. Yes, the third one too.", "R"],
      ["chat", "Invite: Video trivia night", "Fri 8 PM. College Friends video trivia night. Same questions as 2020. Somehow you'll still lose.", "R"],
      ["Tom (Sales)", "Invite: Lunch and learn", "Fri 12 PM. Lunch and learn. You bring lunch. We bring a 50-slide deck.", "R"],
      ["mum", "Invite: Video call", "Sun 2 PM. Video call with your aunts. Your cousin showed me how to make an invite. Accept it.", "R"]
    ] }
  };

  // Wrong call → a follow-up from the same sender. Keyed by right action + the action taken.
  // The follow-up's right action is the original's.
  G.FOLLOWUPS = {
    RA: ["Just bumping this to the top of your inbox!",
      "Did you get my last email? Resending in case it fell into a black hole.",
      "Following up on my follow-up.",
      "Hi again! Not sure you saw this. It's in bold now.",
      "Per my last email (please read my last email)."],
    RS: ["Snooze? I can see your status. You're online.",
      "Circling back while you were snoozing.",
      "A gentle nudge. The next one will be less gentle.",
      "This can't wait, apparently, because I'm still waiting.",
      "I'll keep sending this until replying is easier."],
    AR: ["Thanks for replying! You're now subscribed to three more lists.",
      "Wow, a reply! Nobody ever replies. Here's everything else I've ever written.",
      "Great to hear from you! Let's turn this into a meeting.",
      "Your reply has been forwarded to everyone it could be forwarded to.",
      "Thanks for your reply. It has been archived. You could have done that."],
    AS: ["A reminder about the thing that needed no reminder.",
      "You snoozed an FYI. Here's the FYI again, for your information.",
      "This is your scheduled reminder about something that didn't matter.",
      "Back by popular demand: the email you didn't need.",
      "Snoozed newsletters come back with friends."],
    SR: ["Thanks for jumping on this! Since you're so eager, can we do it now instead?",
      "Great enthusiasm! I've moved the deadline up to today.",
      "Love the energy. Here's the full 60-page draft.",
      "Oh, you're free? Let's start right now.",
      "Since you replied, you're now the owner of this. Congratulations."],
    SA: ["Did this get lost? It's the thing for later. It's later now, apparently.",
      "You archived my \"no rush\"? Now there's a rush.",
      "Resending my \"whenever\" email. Whenever is now.",
      "Found my email in your archive. We need to talk about it.",
      "No rush. But also: any update?"]
  };

  // A correctly snoozed message comes back. Monday to Wednesday: the next morning, gently (reply or snooze again).
  // From Thursday: the same day, angrier, and only a reply will do.
  G.RETURNS = {
    gentle: ["Your snoozed email is back, as promised.",
      "Resurfacing this, as requested.",
      "It's later! Is it later enough?",
      "Back again. Still no rush. Mostly.",
      "Popping this back up. Deal with it or snooze it again.",
      "Remember me? You said \"later.\"",
      "Hello again from your past self's to-do list.",
      "The thing you put off is back. It brought a friend: guilt."],
    angry: ["You snoozed me. I noticed.",
      "BACK. AGAIN. STILL WAITING.",
      "I spent a whole day in the snooze folder. It's cold in there.",
      "Reply now, please. My patience has also been snoozed.",
      "I'M BACK AND I'M IN ALL CAPS NOW.",
      "Resurfacing again. I've started to resent you.",
      "Snoozing is not a strategy. Reply.",
      "It's later. It's very later. Reply."]
  };

  // Replying to a reply-all thread spawns three of these, from random colleagues.
  G.REPLY_ALL_SPAWN = ["Please remove me from this list.", "Please stop replying all.", "+1, remove me.",
    "Why am I on this?", "Who is this?", "Unsubscribe.", "Can everyone PLEASE stop replying all.",
    "Replying all to say: same.", "I think this was meant for someone else?",
    "Please remove me. Sent from my phone."];
  G.COLLEAGUES = ["Ash (Ops)", "Ravi (Finance)", "Jo (Front Desk)", "Ellis (IT)", "Mo (Sales)", "Bea (Legal)",
    "Kit (Design)", "Dev (Data)", "gary"];

  // Archiving an invite turns it into a quick sync (plus a follow-up about the invite). Both want a reply.
  G.QUICK_SYNC = ["Fri 4:45 PM. A quick sync about why you archived my invite.",
    "Fri 4:50 PM. Since you missed the invite, here's a quick sync about the invite.",
    "Fri 4:40 PM, 15 min. A quick sync. Very quick. Unless it isn't.",
    "Fri 4:35 PM. Quick sync to align on the meeting you declined by accident. Was it an accident?",
    "Fri 4:58 PM. Two minutes. A quick sync. Cameras on."];
  G.QUICK_SYNC_NUDGE = "Did you see my invite? Resending it as an email about the invite.";

  // Shown when a call is wrong, so players learn. Keyed by the rule tag, then by the right action.
  G.WHY = {
    boss: "The boss always gets a reply. Even to \"k.\"",
    all: "Never reply to a reply-all. It breeds. Archive it.",
    allBoss: "The boss beats every rule. Reply, even on a reply-all.",
    spawn: "Reply-all fallout. Archive it.",
    urgent: "URGENT isn't, unless it's the boss. Archive it.",
    urgentBoss: "Boss URGENT is real URGENT. Reply.",
    invite: "Reply to accept invites. Archiving one breeds a quick sync.",
    back: "Snoozed mail comes back angrier now. Reply to it.",
    R: "It asked you something: it needs you now. Reply.",
    A: "Nothing for you to do. Archive it.",
    S: "It's for someday, not now. Snooze it."
  };

  // One rule card per morning. `ex` is a one-line example.
  G.DAYS = [
    { name: "Monday", short: "Mon", rule: "The basics",
      text: "Ask one thing: does it need you? Now (a question for you) → Reply. Someday (no rush, next month) → Snooze: it comes back tomorrow. Never (FYIs, newsletters, receipts) → Archive.",
      ex: "The subject line usually tells you. \"Got the logo file?\" → Reply. \"Ideas for later\" → Snooze. \"FYI: fire drill\" → Archive.",
      end: "Monday survived. Only four more." },
    { name: "Tuesday", short: "Tue", rule: "The boss",
      text: "Anything from Diane, your boss, gets a reply. Even \"k.\" Even \"no need to reply.\"",
      ex: "Diane: \"FYI the all-hands moved to 3.\" → Reply.",
      end: "Tuesday: Monday's sequel, done." },
    { name: "Wednesday", short: "Wed", rule: "Reply-all",
      text: "Never reply to a reply-all: every reply spawns three more. Archive it. The boss still gets a reply.",
      ex: "Gary, to all 412 people: \"Who took my stapler\" → Archive.",
      end: "Hump day, cleared. Mostly." },
    { name: "Thursday", short: "Thu", rule: "Fake urgent",
      text: "URGENT means nothing unless it's from the boss: archive it. Snoozed mail now comes back the same day, angrier. Reply to it.",
      ex: "IT: \"URGENT!!! Your password expires in 90 days\" → Archive.",
      end: "Thursday done. Friday can smell fear." },
    { name: "Friday", short: "Fri", rule: "Meeting invites",
      text: "Reply to accept invites. Archive one and it turns into a quick sync. Watch out for the 4 PM rush.",
      ex: "\"Invite: Pre-meeting for the meeting\" → Reply.",
      end: "" }
  ];
  G.PRECEDENCE = "The boss beats every rule. Then invites, then reply-all and URGENT, then the basics.";

  // Ending titles. Checked in this order; the first that fits wins (see game.js titleFor()).
  G.TITLES = {
    hero: { name: "Inbox Zero Hero", line: "Zero unread at 5 PM on a Friday. HR has asked to study you." },
    eotm: { name: "Employee of the Month (Unpaid)", line: "Fast, accurate and tidy. Your reward is a certificate and more email." },
    pmle: { name: "Per My Last Email", line: "You sorted a lot. You sorted it wrong. Everyone is following up." },
    mmm: { name: "Middle Management Material", line: "A tidy inbox and a nagging feeling you should be delegating." },
    ras: { name: "Reply-All Survivor", line: "You started three reply-all storms and lived to tell 412 people." },
    qq: { name: "Quietly Quitting", line: "You reached Friday by doing the minimum. Legally, that counts." },
    meets: { name: "Meets Expectations", line: "Fine. Adequate. Your review will be copied from last year's." },
    b1: { name: "Out of Office: Monday", line: "Burned out before Monday lunch. A company record." },
    b2: { name: "Out of Office: Tuesday", line: "Tuesday took you down. Tuesday takes everyone eventually." },
    b3: { name: "Out of Office: Wednesday", line: "Halfway through the week, all the way through your patience." },
    b4: { name: "Out of Office: Thursday", line: "So close to Friday you could almost hear it." },
    b5: { name: "Out of Office: Friday", line: "Burned out on a Friday. Technically a long weekend." }
  };
  G.TITLE_ORDER = ["hero", "eotm", "pmle", "mmm", "ras", "qq", "meets", "b1", "b2", "b3", "b4", "b5"];

  G.TEXT = {
    tagline: "Swipe your way to zero. Reply-all is coming.",
    burnout: "You have died of burnout.",
    review: "Performance review",
    newMail: "You've received mail!"
  };
})();
