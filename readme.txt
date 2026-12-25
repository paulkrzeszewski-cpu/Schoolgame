Schoolgame - README
====================

What is this?
This folder holds all files for the Schoolgame project.

A sample note
-------------
This is a sample readme.txt file.
You can change any text in this file.

How the game works
------------------
1. Create an account with your name and a password.
2. Pick your teacher.
3. A winding road on a colorful map shows locked circles.
4. The map has 100 circles, one for every monster, then 21 gold bonus circles.
   Scroll down the road to see the end. The finish is at circle 121 at the latest.
   You can collect 5 monsters per day (see Daily limit below).
5. Click the open circle to see an egg and an algebra question.
6. Get the question right to crack the egg and collect a monster.
   The rarity decides which new monster you get (see below).
   A right answer after a hint gives a Common monster only.
7. The next circle opens. Collect all 100 monsters to finish. The prize message shows
   in the notebook as soon as you have all 100.
8. Open Notebook to see all 100 monsters. They fill in as you collect them.
   There are 12 body types: blob, round, tall, egg, ghost, bunny, cat, frog,
   bird, octopus, dino and robot.
   You can collect the same monster more than once if you want to trade copies
   or make it Shiny:
   - 1 copy = one star
   - 2 copies = two stars (x2 badge)
   - 3 or more copies = three stars and a gold Shiny card
9. After circle 100 you have all 100 monsters. The prize message shows. Show it to your teacher.
10. Use Trade to swap monsters with a classmate.

Monster rarities (chance when the answer is right)
--------------------------------------------------
- Common: 60%
- Rare: 25%
- Ultra Rare: 12%
- Legendary: 3%
After a right answer on the first try, the reward is a random monster from all 100,
by rarity. So you often get a copy of a monster you already own. Give copies to friends
with Trade. They need them, and you may get one you do not own back.
Fairness rules (so nobody gets stuck):
- If you get a copy 2 times in a row, the next reward is a monster you do not own yet.
- When the monsters you still need are as many as the circles left, every circle
  gives a monster you do not own yet.
- Because of these rules, at most 21 copies can happen, and the 21 gold bonus circles
  cover them. So circle 121 always completes your notebook, even with no trades.
  With trades you can finish earlier and help friends fill their gaps.
  If you need hints often, you get Common monsters first; the last circles then
  give the missing monsters, so the notebook still fills by circle 121.
Daily limit:
- You can crack 5 eggs (collect 5 monsters) per day.
- The map shows "Today: X of 5 collected" and how many are left for today.
- The collected card also shows "Today: X of 5".
- When you reach 5, the open circle waits until tomorrow. The map says to
  come back tomorrow. Practice still works, and trades still work.
- A failed question (2 wrong tries) does not count. Only a cracked egg counts.
- 5 per day means the 121-circle road takes about 25 play days, about 5 school
  weeks. Players who trade often finish earlier.
- The limit is saved in the phone's browser for today. Changing the phone clock
  or clearing the browser can get around it, like all progress in this game.
- To change the limit, open data.js and change DAILY_LIMIT (for example 4 or 6).
  DAILY_LIMIT = 0 turns the limit off.
Right answers and wrong guesses:
- You get 2 wrong tries on each question.
- After the first wrong try you get a hint.
- After the second wrong try the answer and hint show, the egg stays closed, and
  no monster is given. The circle stays locked. Tap Try a new question to get a
  fresh question for the same circle. No monster is lost.
- You cannot collect monsters by guessing. Every monster needs a right answer.
Questions get harder as you go down the road:
- Circles 1-43: easy questions
- Circles 44-85: medium questions
- Circles 86-121: hard questions
The questions in each level are shuffled, so the order changes every time you play.
There are 65 questions in data.js (22 easy, 22 medium, 21 hard) in 7 topics:
one-step equations, brackets, x on both sides, substitution, fractions, like terms
and inequalities. A question repeats only after all questions in its level have been used.
After one wrong try you get a hint. After 2 wrong tries the answer shows and you get
a new question for the same circle.
Add more questions to a level in QUESTIONS in data.js for more variety (one line
per question; set "difficulty" to "easy", "medium" or "hard", "topic" to a topic
from TOPIC_LABEL, and "hint" to one short hint sentence).

More for students
-----------------
- Hints: after one wrong try, a short hint shows. You get 2 wrong tries on each
  question. A right answer after a hint gives a Common monster only.
- Daily streak: play each day to grow the flame number on the map. Miss a day and
  it starts again at 1.
- Streak reward: every 7 days in a row, your next monster gives 1 extra copy.
  So a player who plays on the weekend too reaches 7 sooner and earns the
  reward for the extra effort. When the reward is ready the flame chip shows
  a gift (fire 7 days gift). The collected card says "7-day streak bonus:
  +1 extra copy!". A failed question does not use the reward. If you miss a
  day, the streak and the 7-day count start again at 1.
  To change it, edit STREAK_BONUS_DAYS in data.js (for example 5).
- Monster of the day: one monster is the target each day. The first copy of that
  monster you collect that day gives 1 extra copy. It is the same monster for all
  players on the same day.
- Monster facts: tap a monster in your notebook to see its fact, copies and stars.
- Shimmer: a monster you get with a trade code gets a rainbow Shimmer copy. Shimmer
  only comes from trades.
- How you did: after each level ends (circles 43, 85 and 121) the collected card
  shows how many questions you got right first try. The notebook shows the same
  notes, the level-by-level score, your most tricky topic, and a "Try again" list
  of questions you got wrong first try.
- Practice: open More > Practice to try questions with no egg. Practice gives no
  monsters and does not change your circles. A hint shows after 1 wrong try, and
  the answer shows after 2 wrong tries.

More for teachers
-----------------
- Topics: open More > Questions for your class. Untick the topics the class is not
  learning yet. Map questions and practice then use only the ticked topics. If all
  topics are off, all topics are used again.
- Class summary: open More > Class summary and tap Copy my progress line. It copies
  one short line: name, monsters owned, circle, first-try score and (when finished)
  the teacher code.
- Teacher code: when a player has all 100 monsters, the prize message shows a
  teacher code like SG-155SFT6. It is made from the 100 monster ids. The same code
  shows on the backup sheet. Ask the player to show the code.
- Backup sheet: open More > Backup sheet. Print the sheet or copy the backup code
  (it starts with SGB1.). The sheet shows the player's name, progress, all owned
  monsters and the backup code. If a device is wiped or the browser is cleared,
  log in and paste the code into step 2 to put the monsters and circles back.

Question editor (for the teacher)
---------------------------------
- Open More > For the teacher > Open the question editor, or open editor.html.
- Add a question: type the question, the 4 options, pick the right answer, type a
  hint, then pick a level (easy, medium or hard) and a topic. Tap Add question.
- Change a question: tap Edit on a question, change it, then tap Save changes.
- Remove a question: tap Delete on a question.
- The game uses your changes when you open it in the same browser. With no
  changes, the game uses its own 65 questions from data.js.
- Save a copy: tap Copy code in the editor. Keep the code safe. To move your
  questions to another device, open the editor there, paste the code, and tap
  Load code.
- Remove all my changes: takes all your changes away, so the game uses its own
  questions again.
- Changes stay in one browser. To give the same questions to your whole class,
  copy the code and add it to data.js (or send the code to the site owner).

How to open the game
--------------------
Double-click index.html. It opens in your web browser.
No install is needed to play.

Install the game (opens like an app, works offline)
---------------------------------------------------
- On the web page (for example the GitHub Pages link), open More > Install the game
  and tap Install Schoolgame. The game then opens from a home screen icon, with no
  browser bars, and works with no internet.
- On a computer with Chrome or Edge, the install button is in the address bar.
- On an iPhone or iPad, tap Share, then Add to Home Screen.
- The first load needs the internet. After that, the game keeps its own copy of the
  files and uses them when the internet is down.
- Sound files and icons load from the saved copy first. Pages and code load from the
  internet when online, so updates arrive without doing anything.

Sound
-----
- The game has these sounds: tap on the open circle, egg shake on a right answer,
egg crack when the shell opens, pop with the confetti, and a kazoo after the pop.
- Tap Sound: on / Sound: off on the map to turn all sounds off or on.
  The choice is saved in this browser.
- The sound files are in the sounds folder. Open sounds.html to hear each one.

Files
-----
- index.html  The page: log in screen, teacher screen, map and question box.
- style.css   Colors, layout and the egg / confetti animations.
- data.js     The teachers, 100 monsters with rarities, and the questions.
- game.js     The game logic: accounts, map, egg and progress.
- editor.html, editor.js, custom-questions.js  The teacher question editor and
  the code that loads the saved questions into the game.
- sounds/     The sound files (MP3).
- sounds.html A test page with a play button for each sound.
- manifest.webmanifest, sw.js, icons/  Files for install and offline play.
- readme.txt  This file.

Trading monsters
----------------
Each player has their own notebook on their own phone. To trade:
1. The giver opens Trade, picks a monster, and taps Make trade code.
   The monster leaves their notebook and a short 6-letter code appears, like
   "7KQM2X". The code is copied to the clipboard for them.
2. The giver taps Share or text it to send the code with Messages or WhatsApp.
   On a laptop the SMS app opens with the message ready. They can also tap
   Copy code, or read the 6 letters out loud.
3. The friend opens Trade, types the 6-letter code (small letters and spaces are
   fine), and taps Redeem code. The monster goes into the friend's notebook.
A code gives one copy of one monster. Each code works one time on each account.
Codes leave out I, L, O and U, so they are hard to mix up.
The friend can redeem the code even if they already have that monster.
Older long codes (they start with SG1.) still work when pasted.
Make a code only when you are ready
to give the monster away, because it leaves your notebook at that moment.
The backup code on the backup sheet is longer. Do not type it by hand; use
Copy backup code or print the sheet.

Notes
-----
- Your account and progress are saved in the browser.
- To add a teacher, open data.js and copy a line in TEACHERS.
- To add or change a monster, edit MONSTERS in data.js. Change RARITY_WEIGHTS
  in data.js to change the rarity chances (they must add up to 100).
- Keep all the files in the same folder.

Created: December 2026
