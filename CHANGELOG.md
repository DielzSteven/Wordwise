# WordWise change log

All changes to WordWise, newest first. Times are UTC (the same as Accra).

Live site: https://dielzsteven.github.io/Wordwise/

---

## 0.98 · 2 Jan 2027: code that's easier to change
Nothing changes in what the site does or how it looks.
- index.html held the page, its styles and all the code in 307 KB. It's now the page alone (58 KB), with style.css, app.js and shapes.js beside it. ocr.js goes from 155 KB to 84 KB, because the letter and digit shapes are in shapes.js, one per line.
- The code is laid out with Prettier, one step per line. That commit has layout only, and .git-blame-ignore-revs keeps it out of GitHub's blame view.
- **Changed** sw.js, so the split can't cause trouble. The page and its files are fetched and saved as one set. Without that, a page opened soon after a release could run the previous release's code, because browsers reuse files for 10 minutes. On a slow connection the saved version still opens after 5 seconds, and the new one is ready next time.
- **Changed** the "There's a newer WordWise" bar to notice a change in any of the files.
- **Checked:** before and after the layout change, the code is the same program with the same comments. All 361 shapes are identical. All 678 style rules are the same, and 60,084 elements look the same across the six games, four screen sizes, light and dark. 110 pictures, each read as every game, gave identical answers. Updating from 0.97, slow and dropped connections, and offline use were all tried.

## 0.97 · 2 Jan 2027: installing works on any address
- **Fixed:** installing, working offline and taking a shared screenshot, and the "There's a newer WordWise" bar, only worked on a github.io address. On your own domain they would have been missing, with no message. Now the page asks for its offline file (sw.js) and sets these up if it loads.
- The copy on Claude still leaves these out, because a page shown inside another page can't be installed. The visitor counter still only counts dielzsteven.github.io, so other people's copies aren't counted as visits.
- **Checked** in Chrome on a made-up domain, on localhost, inside a frame and on a copy without sw.js. On the made-up domain it can be installed, opens offline and reads a shared screenshot. Before, none of those worked there.

## 0.96 · 1 Jan 2027: a backspace key, and help with the Sudoku buttons
- **Added** a ⌫ key on the Sudoku number pad. It deletes the last number you typed and steps back, so a mistake is one tap to fix. The keyboard's Backspace does the same.
- **Added** "What the buttons do" under the Sudoku buttons: one line each for Next step, Show this square, Solve it, Check, Notes, Undo, Clear, Blank and ⌫. It's open the first time, and stays open or closed after that, however you left it.
- **Added** tooltips: press and hold a button on a phone, or point at it on a computer, to see what it does. Holding a button shows the tip without pressing it.

## 0.95 · 1 Jan 2027: type a Sudoku straight through
- **Changed** typing in the Sudoku grid: after each number it moves to the next square, row by row, so you can type the whole puzzle without tapping each square.
  - 0, a space or a dot leaves a square empty and moves on. On the number pad that's the new **Blank** button (it was Erase).
  - Backspace clears the square you just typed and steps back. Delete clears the square you're on. Arrow keys still move around.
  - Tap any square to jump there and carry on typing from that point.
- **Checked** by typing your first puzzle straight through, once with 0s and once with spaces, and a row on the number pad: everything landed in the right squares.

## 0.94 · 1 Jan 2027: no word list on the Sudoku tab
- **Removed** "Words your game didn't accept" from the Sudoku tab. Sudoku is numbers, not words. The list is still there on the other five tabs.

## 0.93 · 1 Jan 2027: Sudoku says which steps a puzzle needs
- **Changed** the Sudoku label from Easy, Medium and so on to the kind of step the puzzle needs: "Only simple steps needed", "Needs pointing", "Needs pairs", "Needs an X-Wing" or "Needs trial and error". Your Expert puzzle from the game showed as "Easy", which clashed with the game's own rating. The game seems to judge by how few numbers you start with and how hard the moves are to spot. WordWise only looked at which kind of step is needed, so now it says that.
- **Checked** on your Expert screenshot: all 30 numbers read right, and Next step solved it all the way, every step matching the answer.

## 0.92 · 1 Jan 2027: a Sudoku tab
- **Added** a Sudoku tab, after Crossword. Scan a screenshot, or tap a square and a number (the keyboard works too, and there's a box to paste all 81 numbers at once).
  - **Next step** finds the next move a person could make, lights up the squares involved and says why it works, in plain words. "Put 2 in" (or "Cross them out") does it for you.
  - The steps go easiest first: only one place for a number, only one number fits, pointing, pairs and triples, hidden pairs, X-Wing. When none of those works, it says the puzzle needs trial and error.
  - **Show this square** gives the answer for the square you picked. **Solve it** fills in the whole answer, in colour so you can tell it apart. **Check** says if everything so far is right.
  - **Notes** shows the numbers that could go in each empty square. Crossed-out ones show in red when a step removes them.
  - It says which kind of step the puzzle needs (changed in 0.93), warns if a puzzle has more than one answer, and Undo takes back any change.
  - If a number is wrong and the puzzle has no answer, it marks the few squares that could be the wrong one.
  - A **How to solve a Sudoku** guide explains each kind of step.
- **Added** reading a Sudoku screenshot. It finds the grid by its thick lines and reads each square. Digits look different in every app, so it groups the squares that have the same digit, then picks the numbers that give the grid exactly one answer.
  - Tested on your two screenshots from two different apps: every number read right (37 and 38). Also tested on dark-mode copies, a smaller phone size and blue player digits, all right.
  - Some apps block screenshots, and the phone saves a black picture. The scan says so and asks you to type the puzzle in. WordWise doesn't try to get around apps that block or detect screenshots.
- **Checked** the steps on your two puzzles and seven harder test puzzles. Every number a step put in matched the answer, and no crossed-out note was ever the right one.
- Works with the floating Screenshot and Paste buttons and the Android app, like the other tabs. The buttons hide while a hint is open, so they don't cover it.

## 0.91 · 1 Jan 2027: Gold Word, inside Letter dice
Words With Friends has a new one-row game, Gold Word: 7 tiles, one row of squares with a bonus or two, and the highest score gets gold.
- **Added** a **Gold Word** sub-tab in Letter dice, next to Just letters. Type your tiles (or scan), set the row, and it shows the Gold word with its score and where it goes on the row. Under it are the next best words and the best word of each length.
  - A word doesn't have to fill the row, and it can start on any square. Every word is tried in every spot, so a short word on the bonus squares wins when it scores more.
  - Tap a square to change its bonus (none, DL, TL, DW, TW, QL, QW). Use − and + for a different number of squares.
  - "Not accepted" works here too.
- **Added** reading a Gold Word screenshot: the row and its bonus squares, and your tiles. A Gold Word screenshot in the normal Letter dice scan, or from the Android app, goes to Gold Word by itself. A Letter dice screenshot still goes to the dice game.
- **Checked** on your 1 January puzzle. Round 1 (W I T S T R L, TW on square 1, TL on square 3) gives WILTS for 39, and round 2 (M J S I F S A, TL on square 3) gives JAMS for 36, starting on square 3. Those are the game's own Gold words. The screenshot reads the row and all 7 tiles right, and three Letter dice screenshots aren't mistaken for Gold Word.
- **Removed** JISM and JISMS for everyone: the game doesn't take them (they beat JAMS, and the game's Gold word was still JAMS).

## 0.90 · 1 Jan 2027: a "Not accepted" button, and scores that lost a digit
The Smart pick in Letter dice was HOWF, and the game turned it down.
- **Added** a "Not accepted" button on every suggested word in Letter dice and Guess word. Tap it and the word is never suggested again on that device, and the picks are worked out again straight away. There's an Undo.
- If you'd already tapped Play this, the same button takes the move back first, so your score and letters are right again.
- In Slide words, the button shows when you tap a word. In Just letters, tap the word.
- **Added** a list at the bottom of the page, "Words your game didn't accept". You can type words in, tap one to put it back, or send the list to us so we can take them out for everyone.
- Wordle keeps its own list, because it's a different game with different words.
- **Removed** HOWF and HOWFS for everyone.
- **Fixed** Letter dice reading a score of 15 as 5. The reader drew its digits with the phone's own fonts, and on some phones the 1 looks so different that it was skipped. Now it has the game's real digits. If a digit still can't be read, it asks you for the score and doesn't guess.
- **Checked** 28 Letter dice screenshots with five different phone fonts: every score is right in all of them. On one of those fonts, the old version got only 10 right.

## 0.89 · 28 Dec 2026: a U read as a V, and an easier way to fix a wrong letter
From a player's screenshot: YOUNG was read as YOVNG, and there was no clear way to correct it.
- **Fixed** in Guess word: a word game with rounded letters was hard to read, because its U and V look a lot alike. WordWise now knows that game's whole alphabet. YOUNG, LEASH and CLASP, which came out as YOVNG, LEASB and CLASF, are right.
- **Changed** where you fix a letter. When a letter needs checking, your guesses now come first, right under the message, with the letter circled in red. The answer is below. Before, you had to scroll past the answer to find it, and the floating buttons covered the choices.
- **Added** a button for any letter that turns the guess into a real word. For YOVNG you get U, so it's one tap. You can still type a letter.
- **Added** a circle whenever a guess isn't a real word, even if every letter looked clear, so there's always something to tap.
- If the letter you pick still doesn't make a word, it tells you and lets you try again.
- **Checked** on 46 Guess word screenshots: 42 read as before, and the 4 that changed are now right. Tried at phone and iPad size, in light and dark mode.

## 0.88 · 28 Dec 2026: circles letters it isn't sure of
- When a scan can't be sure of a letter, it now circles it in red and asks you to check it, the way Board Solver does. Before, it took its best guess, and a U read as a V could throw the whole answer off.
- A letter counts as unsure when it doesn't match any letter shape well, or when the next-closest letter fits nearly as well (U and V, O and Q, L and F).
- Tap a circled letter to fix it. You get the two likeliest letters as buttons, and a box to type a different one. The circle goes once you've picked.
- Works in all four games that read screenshots:
  - Word search: circled squares in the grid. Tap one and pick the letter in the box under the grid.
  - Letter dice: circled dice. Tap one, pick or type the letter, and the suggestions update.
  - Guess word: circled letters in your guesses, with a box under them to fix each one. A letter it changed to make a real word is circled too, so you can check it.
  - Slide words: the column with an unsure letter gets a red outline, with the two likeliest letters to pick from.
- Checked on all the screenshots I have: letters it reads correctly don't get circled. The closest correct call was an O that looked a little like a Q. Smudged copies (a U that could be a V, a damaged H) were circled every time.
- Checked that every screenshot still reads exactly as before, at phone size, in light and dark mode.

## 0.87 · 28 Dec 2026: an Android app with a "Last one" button
- **Added** a test version of WordWise as an Android app. One tap on "Last one" loads your newest screenshot into the game you have open. A website can't do that, because browsers never let a page open photos by itself.
- The app shows the live site, so it's always the newest version without installing it again.
- It asks before it can see your photos. It only looks at screenshots, only when you tap, and only WordWise's own page can use it. Screenshots are still read on your phone.
- The download link is in the questions at the bottom of the page.
- **Checked** on simulated Android 11 and Android 15 phones with 300 screenshots: about a second from tap to answer. Not yet tried on a real phone.

## 0.86 · 28 Dec 2026: gets to the answer faster
- **Fixed** the floating Screenshot button on phones. From far down the page, the slow scroll back up could stop before it reached the answer. It now jumps straight there.

## 0.85 · 28 Dec 2026: the floating button lands in the right place
- **Fixed** where the page goes after you use the floating Screenshot button or Paste. It scrolled past the answer to the "Read 2 guesses" line. Now it lands in exactly the same place as the normal screenshot box: the suggested word, the top picks or the grid.
- **Ready** for an Android app: a "Last one" button that loads your newest screenshot with one tap. It only shows inside the app, because browsers don't let a website open photos by itself.
- **Checked** Guess word (Quick and Step by step), Letter dice and Word search: the same spot to the pixel all three ways.

## 0.84 · 28 Dec 2026: add a screenshot from anywhere on the page
- **Added** a floating Screenshot button, so you don't have to scroll back up to add the next one. The picture goes to whichever game is open, and the page moves to the result. Works in Guess word, Letter dice, Word search and Slide words.
- **Added** a Paste button next to it, for a screenshot you've copied. If there's no picture to paste, it says so. On a computer, Ctrl+V works anywhere on the page.
- The buttons hide when the normal screenshot box is already on screen, while you're typing, and in Crossword, which can't read screenshots yet.
- **Checked** choosing a picture from the bottom of the page in all four games, Paste, Ctrl+V and pasting with no picture copied, at phone size in light and dark mode in Chrome. Not tried on a real iPhone.

## 0.83 · 27 Dec 2026: starts clean when you've been away
- **Added** a clean start in all five games. If you've been away from WordWise for 30 minutes or more, your last puzzle is cleared, whether you closed the page or left it open. A player asked for this.
- It isn't cleared the moment you leave, because people hop between the game and WordWise in the middle of a puzzle.
- A line at the top says it was cleared, with a "Bring it back" button. Settings like Quick, Play it safe and your two opening words stay the same.
- **Checked** leaving for a moment, for 20 minutes and for 31 minutes, a page left open for 40, and bringing the puzzle back.

## 0.82 · 27 Dec 2026: helps you use your eyes
- In Guess the Word, an eye rules out two letters that aren't in the answer. Players only have a couple, and after that they cost coins.
- **Added** a tip when two or more words tie on your 3rd guess: use an eye now, and what to play depending on what it rules out. For PLANK and FLANK it says one eye settles it about 1 time in 7. On your last guess with several words left, it also says coins might be worth it. It doesn't suggest coins anywhere else.
- **Added** a box for the letters your eye ruled out, under the suggested word. A phone screenshot fills it in by itself from the greyed keys on the game's keyboard. On iPad the keyboard isn't read, so type them in.
- **Checked** the keyboard reading on every saved phone screenshot with guesses on it: no letter was wrongly marked. Letters greyed by an eye were tested on a made-up picture, because there's no real screenshot of one yet.
- **Worked out** from 896 puzzles using the 112 real answers: with two words tied you're right 50 times in 100, 59 after one eye and 67 after two.

## 0.81 · 27 Dec 2026: learns from 112 real answers
- **Learned** from a club's shared Guess the Word results: 106 answers from 30 November to 27 December, plus 6 we already knew. Every one was in the dictionary.
- 97 of the 112 were ordinary words. Only 3 were plain plurals or past tenses from the everyday list, though WordWise treated about 1,400 of those as just as likely.
- **Changed** which words Guess word tries first for Words With Friends: plain plurals, past tenses and odd words now come after ordinary ones, as they already did for Wordle. They're still listed.
- **Moved** 399 familiar words, like DAUNT, AFIRE, EMAIL and JOUST, from the less common list to the everyday one, for all the games.
- **Measured** in the app on the 112 real answers, 3 times each with random first words and bonus squares. Answer by the 3rd guess:
  - Step by step: 89 in 100, from 84
  - Quick: 74 in 100, from 72
  - Six of the moved words were answers in the same set, which flatters this. Without them: Step by step 88 from 86, Quick 73 both times.
  - No game ran out of guesses.
- The two opening words in Quick are unchanged. The best pair found would add only about 1 in 100.

## 0.80 · 27 Dec 2026: choose how you want to play
- **Added** a switch under the suggested word in Guess word, in Quick and Step by step, for Words With Friends and Wordle. It's remembered on your phone.
  - **Play it safe** (what you get unless you change it) may suggest a word that can't be the answer when that narrows things down. With BLAST, FLASK and GLASS left it says ABACK, which shows which one it is.
  - **Go for the answer** only suggests words that could be the answer. There it says BLAST. If more words fit than you have guesses left, it tells you so.
- This replaces the middle way from 0.79.
- **Measured** on the same games both ways, Step by step:
  - 300 Wordle games: solved by the 4th guess 93 in 100 playing safe, 88 going for the answer. Ran out of guesses: none against 2.
  - 300 Words With Friends games, common words: 3rd guess 85 in 100 against 80. Ran out: none against 1.
  - 60 Wordle games picked for having many rhyming words: ran out once against 6 times.

## 0.79 · 27 Dec 2026: possible answers first
- **Changed** what Guess word suggests from the 4th guess on in Wordle and games like it. With BLAST, FLASK and GLASS left and three guesses to go, it said ABACK, which can't be the answer. Now it says BLAST, because trying them in turn can't run out. A word that can't be the answer only comes up near the end when it's clearly safer.
- **Added** possible answers next to the early suggestions. When the best word for narrowing things down can't be the answer, it now says "Want one that could be the answer?" and lists up to four.
- **Fixed** a reason that wasn't always true: it only says trying words one by one could use up your guesses when it really could.
- **Changed** the wording when it reads a game that looks like Wordle: "Read 2 guesses from Wordle or a game like it".
- **Checked** on the same 300 Wordle games before and after: 93 in 100 by the 4th guess both times. Always suggesting a possible answer, even early on, brought that down to 88, so early on it still puts the best narrowing word first.

## 0.78 · 27 Dec 2026: gets out of rhyme traps
- **Changed** what Guess word does from the 4th guess on. In a puzzle where the answer was BASTS, CASTS, FASTS and MASTS fit too, and WordWise would have tried them one by one, often to the 6th guess. In 5 of 60 test games it ran out. Now it plans to the last guess: when trying them in turn could use up your guesses, it suggests a word that tells them apart, like WOMBS, and says why.
- It also counts less common words when it plans those guesses. 2 of the 10 real answers we know (TRANK and BASTS) were less common words.
- **Checked** on BASTS with every position of the bonus squares and many first words: solved by the 5th guess in 148 of 160 games and on the 6th in the other 12. Before, 99 of the 160 took all 6 guesses and 5 more ran out.
- **Checked** on the same 800 Words With Friends games as before: 3 stars as often as before (85 in 100 for common words, 58 for less common ones). On 400 Wordle games, about the same as before, and none took 6 guesses.
- Still a limit: when several words rhyme and score the same, nobody can be sure of the 3rd guess.

## 0.77 · 27 Dec 2026: no more odd words near the end, and a nudge to reload
- **Changed** what Guess word suggests when 3 to 6 words are left. After FOCUS and CARLE in a Wordle it said ABATE, which couldn't be the answer, when REACH and REACT were still possible. It now plays a word that could be the answer unless another word clearly saves guesses, and it lists the words that are left. If it does suggest a word that isn't the answer, it says so and why.
- That ABATE came from having Words With Friends selected, or from a page left open since before 0.74. Wordle mode already said REACH.
- **Added** a yellow "There's a newer WordWise. Tap to reload" bar when a page has been left open and a newer version is live. Your guesses are kept.
- **Changed** the link under the 3-star box to "Playing Wordle? Tap here to switch".
- **Checked** on 400 Wordle games before and after: about the same overall (3.5 guesses on average both times, 51 in 100 by the 3rd guess against 49, 94 by the 4th against 96). On 400 Words With Friends games, still 85 in 100 by the 3rd guess.

## 0.76 · 26 Dec 2026: Quick gives you two words to open with
- **Added** two opening words to Guess word's Quick tab for Words With Friends. Play them, take one screenshot before your 3rd guess, and play the word you get: still one trip. Each phone gets one of 14 pairs and keeps it, so you can learn them and not everyone opens the same way.
- **Why:** a player wanted it quick and still wanted 3 stars. Quick lost most of its stars because of the first two words, not because of using one screenshot.
- **Measured** in the app itself, from start to finish. Answer by the 3rd guess, on made-up puzzles with common words:
  - Quick with any two words of your own (300 games, random everyday words): 43 in 100
  - Quick with the two words (500 games): 75 in 100
  - Step by step (400 games): 85 in 100
  - Less common answers, like TRANK: 55 in 100 with the two words, 58 step by step
- This replaces the "about 60 in 100" given for your own two words in 0.70, which came from the separate practice program.
- **Changed** the "Good to know first" note to match. You can still play your own words.
- Wordle's Quick is unchanged.

## 0.75 · 26 Dec 2026: row 3 always goes for the 3 stars
- **Fixed** a mistake on row 3 of Words With Friends' Guess the Word. When only a few words were left (6 or fewer), WordWise could skip the 3-star target and suggest a word that couldn't be the answer, even when it had one that scored the target exactly. For example, after RITES and ACING it said LUPIN when UNZIP scored the target. Now, on row 3, a word that scores the target always comes first.
- **Why it was missed:** the earlier percentages (about 88 in 100) came from a separate practice program that didn't have this mistake, not from the app itself. A player said it usually took 4 or 5 guesses, so this time the app itself was played from start to finish.
- **Measured** in the app, Step by step, the same 800 made-up puzzles before and after. Answer by the 3rd guess:
  - common words: 79 in 100 before, 85 now
  - less common words, like TRANK: 27 in 100 before, 58 now
  - Every miss left is a tie: two or more words fit and score the same.
- **Replayed** the 9 real answers we know (ADMIT, DEBUG, BOLLS, EVERY, TRANK, QUOTE, TEASE, FLANK, JOULE) 12 times each with different first words and bonus squares: 93 of 108 by the 3rd guess.
- **Changed** the 2nd-word note: it no longer gives a number, because the number only counted common words.
- Wordle isn't affected, as it has no target.

## 0.74 · 26 Dec 2026: Wordle gets its own side
- **Added** a Words With Friends / Wordle switch at the top of Guess word. Reading a screenshot picks the game for you, and it's remembered until you change it.
- **Changed** which words come first for Wordle. Its answers are never plain plurals ending in S or ES, or past tenses ending in ED, so those now come after the likely answers. So do about 500 words that are technical, foreign or name-like. They aren't hidden, in case one turns up: "Less likely, but they also fit". On one saved Wordle, NEXUS now comes before NEVUS.
- **Added** Wordle wording in Quick ("Stuck? Get your next word"), because Wordle has no row 3 squares to wait for. The "Good to know first" note has a Wordle version too, and Score check is hidden for Wordle.
- **Added** first words for Wordle that could be the answer themselves.
- Words With Friends suggests the same words as before.
- **Checked** on 700 played-out Wordle games. From the first word, the answer came by the 3rd guess about 50 times in 100 (42 before). With two words of your own, it came by the 4th guess 81 times in 100 (74 before). The answers were drawn from WordWise's own likely words, so real puzzles may differ a little. When the answer was one of the unlikely words it took about half a guess longer, and every game was still solved in 6.

## 0.73 · 26 Dec 2026: says so when it's a toss-up
- **Changed** what Guess word says on row 3 when two everyday words fit the colours and both score the 3-star target. In one puzzle PLANK and FLANK both scored 84, because P and F are both worth 4 points, and WordWise called PLANK "the best one to try first". Nothing could tell them apart, so it now says it's a toss-up, names both, and suggests playing the one that feels more likely.
- **Fixed** the 2nd-word note saying "about 10 times in 10". The real figure there was 96 in 100. It now says "more than 9 times in 10".
- The suggested words haven't changed.
- **Checked** on that puzzle's two screenshots and on the other saved Guess the Word screenshots, in Quick and Step by step.

## 0.72 · 26 Dec 2026: Quick says what it can't do
- **Added** a yellow "Good to know first" note in Guess word's Quick tab. It says Quick is faster but won't get 3 stars as often as Step by step, because you choose the first two words yourself, and that it sometimes takes a 4th guess or more. It also says what helps: ten different letters in the first two words, with common ones like E, A, R, S and T. A link in the note opens Step by step.
- The note is open until you tap Got it. After that it stays as one line, so it doesn't slow Quick down, and a tap opens it again.
- **Checked** in light and dark mode, after a reload, and that Quick gives the same words as before.

## 0.71 · 25 Dec 2026: Letter dice, just letters
- **Added** a Just letters tab in Letter dice. Type your letters and every word shows as you type, longest first, with the best points at the top. Tap a word length (such as 5) to see only words that long, and WordWise remembers it. ? works as a blank. There's no board to set up.
- Letters carry over between the tabs, so you can start with Just letters and switch to the full board without typing them again. Just letters doesn't know your board, so the best move with bonus squares still comes from the other two tabs, which haven't changed.
- **Why:** Nancy uses an unscrambling site because she only has to enter her letters, but it gives her no control over word length. Under Type it in, WordWise showed a whole board set-up form before the letters box.
- **Checked** five sets of letters, including a blank and one with no words: the list is exactly every word in the dictionary those letters can make. Scanning, typing and clearing in the other tabs work as before.

## 0.70 · 25 Dec 2026: Guess word in one screenshot
- **Added** a Quick way to use Guess word: play your own first two words, take one screenshot just before your 3rd guess, and read it. You get the word to play in big letters with a short reason. That one screenshot shows both guesses, the 3-star target and row 3's TL and DL squares, so it's one trip to WordWise per puzzle.
- **Kept** the full version as it was, under Step by step. The two tabs share your guesses, so you can read one screenshot and switch between them to compare. Quick opens first; after that, WordWise remembers the one you used last.
- **Why:** Nancy found the results good but said switching back and forth after every guess took longer than guessing herself.
- **How they compare**, played out on random puzzles with everyday words: two words of your own and then one screenshot gets the answer by row 3 about 60 times in 100, and by row 4 about 94. The same two words without the target and squares get it by row 3 about 20 times in 100. Step by step from the first word gets about 88. First two words with ten different, common letters do better than other pairs, so Quick suggests that.
- **Checked** Quick on seven saved Words With Friends screenshots and one Wordle one, including an unread target, a 4th guess and a screenshot taken too early. Step by step gives the same results as the last version on all nine earlier tests.

## 0.69 · 24 Dec 2026: Letter dice re-roll ideas by word length
- **Added** **Word length** at the top of the re-roll ideas in Letter dice: All, or one length per open row (for example 4, 5 or 7 letters). Pick 7 letters and every list shows only 7-letter words:
  - **Re-roll one die**: which letters work for each die. *Example:* with R E T A I N X, re-roll the X and 17 letters make a 7-letter word (E → TRAINEE, D → TRAINED, S → NASTIER…), 93% over 2 re-rolls.
  - **Re-roll two dice**: the best pairs, for that length only.
  - **Re-roll ideas**: only that row, opened.
- Your pick is remembered for next time. The Smart pick still looks at every row.
- Checked that every word listed at each length really is that long.

## 0.68 · 23 Dec 2026: Word search shows your screenshot, and rows and columns can be fixed
- **Added** "Your screenshot" under the word list after a scan, so you can compare a letter with the game without switching apps. Tap the picture to see it bigger.
- **Added** row and column tools: tap any letter, then "A row or column missing, or one too many?" to add a row above or below, add a column left or right, or delete that row or column. A new row or column gets one box where you type all its letters at once. An Undo button appears after each change.
- **Added** a line above the word list: how many words are found, and which ones aren't in the grid.
- **Why:** ideas from Puzzle Solver (puzzlesolver.io). Its reader added three words that weren't in the FOREMOTHERS puzzle, but these three features were worth having.
- **Checked** on the FOREMOTHERS screenshot: deleting the top row loses MARGARET, and adding it back by typing ELIZABETHS finds all 10 again. Adding a column and tapping Undo restores the grid. The basic Word search test still reads its grid exactly.

## 0.67 · 22 Dec 2026: play the suggested word, type your own only if you must
- **Changed** under Type it in, the suggested word and its "I played" button now come first. The typing box moves underneath, as "Played a word that isn't suggested above? Type it and tap Add". Playing WordWise's words is what gets 3 stars, and typing your own was looking like the main way.
- **Changed** every suggested word is now tappable: tap the first word, or any of the other good picks, to add it as the word you played. The guide's step 2 says the same.
- **Changed** the first-guess message no longer says how many first words there are, how often they get 3 stars, or that it picks a different one each day. It now just says: play it, then tap the button, or start with one of the other strong first words shown.
- **Checked** the typed, screenshot and button-only tests again: same answers as before.

## 0.66 · 22 Dec 2026: Guess word gets Scan a screenshot / Type it in tabs
- **Added** the same two tabs as Letter dice and Word search: "Scan a screenshot" shows the screenshot box, "Type it in" shows the box for typing your guesses. Your guesses, Try next, the "I played" button and Score check show under both. WordWise remembers which tab you used last.
- **Changed** reading a shared screenshot switches to Scan a screenshot by itself. The guide's steps and the screenshot box now point to the Type it in tab.
- **Checked** all the typed and screenshot Guess word tests again through the new tabs: same answers as before.

## 0.65 · 22 Dec 2026: less empty space on phones
- **Changed** on phones, the example picture in the Guess word and Crossword guides is now small and sits at the top left, like the pictures in the screenshot boxes. Before, it was large and centred, which left a wide empty strip beside it and squeezed the steps into a narrow column.
- **Fixed** an empty gap under the screenshot box in Letter dice (and anywhere else a message line had nothing to say yet): an empty message now takes no space.
- **Checked** all five games at phone size in dark mode, before and after.

## 0.64 · 22 Dec 2026: Word search reads much faster, and keeps highlighted rows
- **Fixed** a row covered by a solid found-word highlight (a blue bar across the whole row) was dropped from the grid. In the FOREMOTHERS puzzle the top row, ELIZABETHS, went missing, so the grid had 10 rows instead of 11.
- **Faster** that missing row made MARGARET not fit the grid, which started a slow second reading of the whole word list. On a phone that can take half a minute, which looks like it's stuck. With the row kept, this screenshot reads in about 0.6 seconds on a computer instead of 4.6.
- **Faster** when just one word is off by one letter (DOGGFREL), it no longer re-reads the whole list. The page already fixes that spelling to match the grid (DOGGEREL) and asks you to check it.
- **Checked** old and new readers on all 533 saved Word search screenshots: only 5 changed, all for the better (above, plus one junk word, TAT, no longer added). The total reading time fell from 647 to 559 seconds. The slowest screenshot went from 10.4 seconds to 0.6, and the number over 3 seconds fell from 70 to 51.

## 0.63 · 22 Dec 2026: less typing, fewer taps
- **Added** an "I played …" button under Try next. One tap adds the suggested word as your next guess, so there's nothing to type.
- **Added** colours that fill themselves in: a new guess starts green where that letter is already known to be green, yellow where a letter is known to be somewhere else, and grey otherwise. You only tap what's new.
- **Added** on row 3, when no everyday word scores the 3-star target but a less common word does, it now suggests that word (the TRANK puzzle). When an everyday word does score it, any less common words that also score it are named underneath, in case the answer is one of them.
- **Added** on your last guess, it now always suggests a word that could be the answer, never one that only narrows things down.
- **Checked** typed in all 7 Words With Friends puzzles we have answers for (ADMIT, DEBUG, BOLLS, EVERY, TRANK, QUOTE, TEASE) and 2 Wordle games: every one gives the same suggestions as its screenshots. Played all 7 using only the new button and colour taps, from 3 different first words: 18 of 21 solved by row 3 and the rest on row 4, in about 17 taps each, all with no typing.

## 0.62 · 22 Dec 2026: typing your guesses works like a screenshot
- **Added** guidance for people who type their guesses instead of reading screenshots. After the first typed guess, the yellow box asks for the 3-star target, just under your guesses where you're looking. It has a "Playing Wordle or another game? Skip this" link so Wordle players aren't asked again.
- **Added** a second yellow box on row 3: "Now copy row 3's bonus squares", with five squares to tap (once for DL, twice for TL). This is what lets WordWise pick the word that scores the target. Before, typing users had to find all of this in Score check themselves.
- **Changed** typed guesses now move the row on by themselves (2 guesses typed means you're on row 3), and row 3's squares are remembered for rows 4 to 6, as with screenshots.
- **Changed** the target box only takes a number once it could be a real target (24 or more), so typing "36" doesn't stop at "3".
- **Checked** typing Nancy's two puzzles: BARES, ABUSE with target 24 and TL 1, DL 4 gives TEASE; FOCUS, JUROR with 111 and TL 1, DL 2 gives QUOTA or QUOTE, and after GUMBO still QUOTA or QUOTE. Wordle typing shows the box once, Skip hides it for good, and screenshots work as before.

## 0.61 · 22 Dec 2026: old Fine-tune letters can't override your guesses
- **Fixed** a letter left in Fine-tune's "somewhere in the word" box from an earlier puzzle kept counting, even when your guesses showed that letter grey. On today's puzzle (BARES, ABUSE) a leftover B made it say "Play BLASE", although B is grey in both guesses. The answer was TEASE.
- **Changed** reading a screenshot now empties that box, since the screenshot shows every guess. When you type guesses instead, any letter they show grey is taken out of the box.
- **Changed** when a screenshot's target can't be read but an earlier screenshot of the same puzzle had it, the message now says which target it's using, instead of pointing to a yellow box that isn't shown.
- **Checked** the BARES, ABUSE screenshots with B, L and BL left in the box: all now say TEASE, the only everyday word that scores 24 on row 3. The earlier puzzle checks give the same answers as before.

## 0.60 · 21 Dec 2026: a big box asks for the target when it can't be read
- **Added** a large yellow box right under the screenshot box when a Words With Friends screenshot's 3-star target couldn't be read. It says what to type and where to find it ("Score 72 pts to earn ★★★"), has a big number box, and the cursor goes straight into it. Typing the target updates Try next at once.
- **Added** a check on what's typed: if it doesn't divide by 3, it asks you to check the number.
- **Changed** the box doesn't come back on the next screenshot of the same puzzle, since the target is kept. It shows again for a new puzzle, never for Wordle, and Clear hides it.
- **Why:** the target is what lets WordWise pick the 3-star word on row 3. Before, an unread target only got one line of text asking you to type it into Score check further down, which was easy to miss.

## 0.59 · 21 Dec 2026: the 3-star target on an iPad
- **Fixed** reading the 3-star target from iPad screenshots. On an iPad the "Score 111 pts" text is much smaller compared with the screen width, so the reader skipped the digits: it read 111 as 11, or found nothing.
- **Fixed** the search for the target on a board with no guesses yet: it now starts from the top of the squares.
- **Added** a check that the target is a multiple of 3, since it's always row 3's score times 3 (row 3 is a TW). A number that isn't is treated as misread.
- **Changed** a target left over from an earlier screenshot is now kept only when the guesses show it's the same puzzle.
- **Why:** Nancy's QUOTE puzzle (FOCUS, JUROR, GUMBO, on an iPad). With the target read as 11, it couldn't use the score at all. Now it reads 111 on all four screenshots and on row 3 says QUOTA or QUOTE, the only two words that score 111 there.
- **Checked** all 35 saved Guess word and Wordle screenshots: only Nancy's iPad ones read differently, and all four now read 111.

## 0.58 · 21 Dec 2026: clear your letters in one tap
- **Added** a ✕ button inside the "Your letters" box in Letter dice. It empties the box in one tap, so you don't have to delete letters one by one. It shows only when there are letters in the box.
- **Why:** Nancy asked for a way to wipe out the letters instead of deleting them one by one.
- **Checked** typing, clearing, reading a screenshot and reloading the page: the button shows and hides correctly, and the box keeps the cursor after clearing so you can type straight away.

## 0.57 · 21 Dec 2026: a less common answer is named after row 3
- **Added** a line under "Play …" on rows 4 to 6 when row 3's squares weren't read: it names the less common words that could also score the target, and suggests reading a screenshot taken before the 3rd guess next time.
- **Why:** Nancy takes her screenshots after 3 guesses. By then her tiles cover row 3's TL and DL squares, so WordWise can't tell which word scores the target. On her puzzle it said "Play PRANK" and gave no other word, but the answer looks to be TRANK.

## 0.56 · 21 Dec 2026: row 3's squares are remembered
- **Added** remembering row 3's TL and DL squares once they've been read. On rows 4 to 6 those squares are under your tiles, so before it could only check whether a word scores the target with any TL and DL. Now, if row 3 was read, it checks the answer against the squares row 3 really had.
- **Changed** the same check to let a less common word through when it's the only one that scores the target, instead of ignoring the target.
- **Why:** Nancy's puzzle (FOCUS, DREAM, BRAWN, on an iPhone). Row 3 had DL on letter 4 and TL on letter 5, and the target is 66. Of the words still possible on row 4 (GRANT, PRANK, PRANG, TRANK and others), only TRANK scores 66 there: (1 + 1 + 1 + 2×2 + 5×3) × 3. Before, it said GRANT or PRANK. Now it says TRANK.
- **Checked** Read a screenshot on Nancy's iPhone screenshots (1284 by 2778): guesses, colours, squares and target all read right.

## 0.55 · 20 Dec 2026: help after row 3, and plainer endings
- **Added** the 3-star target to rows 4 to 6. Row 3's squares are under your tiles by then, but the answer still scores the target on row 3 with one TL and one DL somewhere in it. Words that can't reach that sum with any TL and DL are now left out, and the page says how many. On the BOLLS puzzle, read on row 4 after ALOES, CULTI and POLLS, that rules out DOLLS and ROLLS, leaving BOLLS.
- **Added** a plain answer when one or two words are left: "Play DEBUG: it's the only word that fits", or "If it isn't X, it's Y". Before, the Try next box could be left showing an old suggestion.
- **Changed** Try next when 3 to 6 words are left: if one of them could be the answer and its colours would tell the others apart when it's wrong, it suggests that word. That can win straight away and never costs an extra guess.
- **Why:** a friend took her first screenshot after 3 guesses and found it still didn't give her the word.

## 0.54 · 20 Dec 2026: row 2 aims for 3 stars
- **Changed** Try next on row 2 when Score check knows the 3-star target. The answer's letters must add up to a third of the target on row 3, counting the TL and DL squares that row will show (one of each, in places not known yet). So it now suggests the word after which, most often, only one word fits that sum on row 3, and the answer can be played there. Before, it suggested the word that rules out the most words in general.
- **Why:** on today's puzzle (ALOES, then CULTI), five everyday words scored exactly 60 on row 3: FOLDS, MOLDS, POLLS, BOLLS and YOLKS. Only one could be played for 3 stars, and the answer was BOLLS. With BILLY on row 2, which it now suggests, BOLLS would have been the only word left that scores 60 on row 3.
- **Checked** across all 4,481 everyday words with a random TL and DL on row 3: 3 stars about 88 times in 100, up from 80 (RATES first), and 3.16 guesses on average, down from 3.28.

## 0.53 · 20 Dec 2026: how to take a screenshot on an iPhone
- **Fixed** the screenshot tip shown when a picture can't be read. It said to press power and volume-down, which only works on Android. It now gives the iPhone buttons too: side button and volume-up, or side button and Home on older iPhones.

## 0.52 · 20 Dec 2026: a different first word each day
- **Changed** Guess word's first-word suggestion. It always said RATES, so everyone using WordWise would open with the same word. Now it picks one of 19 first words that do about equally well, a different one each day on each phone, and lists four others: TALES, CARES, ROLES, RATES, RACES, LORES, REALS, SLATE, LANES, TRIES, TIRES, TEARS, ALOES, EARLS, LASER, STARE, RITES, NEARS and DEAIR.
- **How they were chosen:** the 48 best first words were played out against all 4,481 everyday words, with a random TL and DL on row 3 and Score check. Each of the 19 gets the answer by row 3 in 78 to 81 puzzles out of 100 (RATES 80, DEAIR 78). Only everyday words are on the list, plus DEAIR, so the opening looks natural. Obscure words that score as well, like LARES and TARES, were left off.
- The same phone keeps the same word for the whole day, so it doesn't change while you're playing.

## 0.51 · 20 Dec 2026: on row 3, play a word that could be the answer
- **Fixed** Try next on row 3 when several everyday words score the 3-star target. It used to suggest a word that only narrows things down, which can never earn 3 stars because only the answer does on row 3. Now it suggests one of the words that score the target, the one whose colours best tell the others apart if it's wrong, and names the others.
- **Why:** on today's puzzle (RATES, COLIN, then row 3), DEBUG, JUDGE and FEMME all score exactly 69 on row 3. Try next said BEEFY, so the answer, DEBUG, came on row 4 for 2 stars. Now it says DEBUG.
- **Checked** across all 4,481 everyday words, with a random TL and DL on row 3: starting with RATES and using the row-3 score clue, the answer comes by row 3 about 80% of the time. Starting with ADIEU, about 73%.

## 0.50 · 20 Dec 2026: easier to start, from a friend's feedback
- **Changed** Guess word so you can start straight away. The **Try next** box now sits right under your guesses, so the suggested first word (RATES) shows without scrolling, and the 3 steps at the top say so: play the word under Try next, take a screenshot after each guess and tap Read a screenshot, then play the next word it suggests. Before, it looked as if you had to make two guesses and type them all in before it helped.
- **Added** plain steps and a **Try an example** button to Crossword: tap how many letters, type the ones you know, and the words that fit appear. The example fills in C _ O S S W _ R D.
- **Added** "A screenshot, not a camera photo" to every screenshot box, and to the message when a picture can't be read: a photo of the screen taken with a camera won't work, so take a screenshot (power and volume-down together on most phones).
- **Why:** a friend tried WordWise. Letter dice, Slide words and Word search worked well for her. Photos of the screen didn't work, Crossword wasn't clear to her, and Guess word seemed to need a lot of typing before it helped.

## 0.49 · 19 Dec 2026: re-rolls read from the Roll button
- **Added** reading how many free re-rolls you have left from the game's Roll button when you scan. It shows one blue square for each re-roll left. The count is used instead of the guess from comparing scans, and the scan message says it came from the Roll button.
  - Tested on your 3 screenshots: two with 2 squares (7 and 8 dice) and one with 1 square (E S E E A T N O). All read right.
  - *Not yet:* a screenshot with no free re-rolls left, so the button's look at 0 hasn't been seen. Until then, a scan with no squares falls back to the old guess.
- Closes the item in Planned.

## 0.48 · 19 Dec 2026: re-roll two dice
- **Added** **Re-roll two dice** in Letter dice, under Re-roll one die. It shows the 3 best pairs of dice to re-roll together, keeping the rest. For each pair it shows your chance of filling a row, how many letters work on either die, how many pairs of letters work, and example words.
  - Two dice give you two chances each roll. With 2 re-rolls left, the chance assumes that after a miss you keep a die that helps and re-roll only the other.
  - *Your example* (I G H T C Z, 5-square row): re-roll C + Z for 97% (12 letters, like B → BIGHT, M → MIGHT), against 88% for the C alone. Re-rolling G + Z is a little better still at 99%, because keeping the C also allows THICK, PITCH and BITCH.
  - *From your game* (F S E B A T N, last move): re-roll B + F for 82%, against 61% for the F alone.
- **Changed** the Smart pick to weigh two-dice re-rolls on your last move too. Its chances for two dice also now count keeping a helpful die after a miss.
- **Checked** every percentage against 40,000 simulated rolls on 5 racks with 1 and 2 re-rolls left. All were within about 1 point.

## 0.47 · 19 Dec 2026: re-roll one die, and 8 dice from the Extra Die
- **Added** **Re-roll one die** in Letter dice. For each die it shows how many different letters would let you fill a row if you re-roll only that die, which letters they are, and your chance of rolling one.
  - *Your idea:* if changing an I gives 2 letters that work and changing an R gives 4, re-roll the R.
  - *From your game* (F S E B A T N, last move, 7-square row): re-roll F gives 8 letters (61% over 2 re-rolls), B gives 6 (53%), T gives 1, and A, E and S give none.
  - Checked letter by letter against the word list on 6 different racks.
- **Fixed** the Smart pick missing the best re-roll. It only ever suggested re-rolling every die a word leaves unused. It now also tries re-rolling just 1 or 2 dice and keeping the rest.
  - *From your game with the Extra Die* (F S E B A T N O): it used to say re-roll A + F (42%). Now it says re-roll just the F: 22 letters fill the row, over 99% with 2 re-rolls.
- **Tested** scanning with the Extra Die on your 2 screenshots. 8 dice read as F S E B A T N O, and with 7 dice the empty Extra Die slot isn't taken for a die. The board, scores and opponent's rows were also read right.
- **Changed** the last coins-only messages to say a video gives a free roll too.

## 0.46 · 19 Dec 2026: Letter dice matches the official Dice Challenge rules
- **Fixed** the win chance. Words With Friends' Dice Challenge announcement says each player has their own randomly made board, but the app was working out your opponent's future points from your bonus squares. Now it assumes their board has the same row lengths as yours and about as much bonus value, without guessing where their squares are.
- **Changed** the message when your 2 free re-rolls are used up. Extra rolls can be free by watching a video, not only paid for with coins.
- **Added** a note for the **Extra Die** power-up: type all 8 letters. Words, Smart pick and re-roll chances all work with 8 dice. Scanning a screenshot with 8 dice was tested in 0.47.
- **Fixed** a typo in How scoring works.
- Nothing else in the announcement changes the scoring: letters, bonus squares, the x1 to x5 round multiplier and the row bonus were already counted.

## 0.45 · 19 Dec 2026: Letter dice keeps going after the free re-rolls
- **Changed** what Letter dice says when your free re-rolls are used up. It used to say "No re-rolls left this round. Ideas come back on your next move." But the game lets you keep rolling for coins, so the re-roll ideas now stay, worked out for one paid roll, with a warning that it costs coins (the Roll button shows the price, 5 coins in the games seen so far).
- **Changed** the "roll first" Smart pick, for when no word fills a row, to work after the free re-rolls too, with the same coins warning.
- **Added** a "roll first" Smart pick on your last move when one roll could give a much bigger word. Before, the last move always took the highest score now. On your screenshot (dice D R A E L Y L, last row 7 squares with QW): DALLY scores 50, but re-rolling the A for an E makes ELDERLY for 340 (row filled, QW and the +100 bonus). That's a 24% chance over 2 free re-rolls, or 13% on one paid roll, so a roll is worth about 119 (or 87) points on average against 50.

## 0.44 · 19 Dec 2026: green letters and the solved screen
- **Tested** Read a screenshot on a real Words With Friends screen with green letters: the "Guess word completed" screen from today's puzzle (VALUE, TRANS, ADMIT). Green letters there are white on green, and they're read right.
- **Added** recognising a solved puzzle: when the last guess is all green, the page says it's solved and doesn't ask about the next row.
- **Changed** the message when a misread letter is corrected, to say plainly what was changed. On the small tiles of the solved screen, TRANS was first read as TPANS and corrected.

## 0.43 · 19 Dec 2026: tested on today's puzzle, and the ★ only on row 3
- **Tested** Read a screenshot on 3 more real Words With Friends screenshots from today's puzzle, one with a notification covering the top. All guesses, colours, TL and DL squares and the 57-point target were read right.
- **Changed** Score check to give the ★ only on row 3. The 3-star target is what the answer scores on row 3, so a word that scores it on row 1 or 2 isn't a clue. Those rows now say to check again on row 3.
- **Changed** Try next on row 3: when exactly one everyday word scores the target, it names that word as the likely answer. On today's puzzle, after VALUE and TRANS, that's ADMIT.

## 0.42 · 19 Dec 2026: Guess word reads screenshots
- **Added** **Read a screenshot** to Guess word. It works with Words With Friends' Guess the Word and Wordle, including Wordle's dark mode and colour-blind mode. It reads each guess and its colours, and puts them in Your guesses, where you can tap a letter if a colour is wrong.
- **Added** Score check filling itself in from a Words With Friends screenshot: the row you're on, its TL and DL squares, and the 3-star target. The word that scores the target then gets its ★ without you typing anything. That works before your first guess too.
- **Added** a check that every word read is a real word. If one isn't, the next-best reading of each letter is tried, and if that doesn't help, the page says which word to check.
- **Added** Guess word to the list of games when you share a screenshot to WordWise.
- Other guessing games may follow later. Typing your guesses still works for any game.
- **Tested** on 2 real Words With Friends screenshots, 2 made from them with more rows and a green letter, and 6 made-up Wordle screenshots in its light, dark and colour-blind colours. Green letters in Words With Friends haven't been seen in a real screenshot yet.

## 0.41 · 19 Dec 2026: Guess word is easier to use, for any guessing game
- **Changed** how you enter guesses. Type the word you guessed and tap **Add**. It appears as 5 tiles, and you tap each tile until it matches the game's colour: grey, then yellow, then green. Before, you had to copy each letter into the right green, yellow or grey box yourself, which took time. Repeated letters work too: if one E turns green and the other stays grey, that's understood as "just one E".
- **Changed** the heading to say it works for Wordle, Words With Friends' Guess the Word and other 5-letter guessing games, with 3 short steps on how to use it.
- **Moved** the green, yellow and grey boxes into **Fine-tune the letters**. They now fill in from your guesses, and you can still type letters there directly.
- **Added** a **Try next** box above the list. It names one word to guess next and says why: it rules out the most of the words that still fit. Before your first guess, it suggests a good first word.
- **Changed** **Load example** to show two guesses already coloured, so you can see how it works.
- **Changed** Score check: it's labelled "Words With Friends only" and explained in plain steps, with an example (after DEAIR and LOUSE, JOULE scores the 114-point target on row 3, so it's the answer).
- **Added** a note under "Include rare words": Wordle's answers are everyday words, so you can untick it for Wordle.
- **Why:** a friend who tried it said it wasn't clear how to start, and that working out a word without green letters took too long.

## 0.40 · 18 Dec 2026: about 14,700 more Words With Friends words
- **Added** about 14,700 words that Words With Friends accepts beyond the ENABLE list, the same ones Board Solver now uses. They come from two free word lists kept by other players ([wwfred](https://github.com/gonsie/wwfred) and [WWF-Cracker](https://github.com/Emmennater/wwf-cracker)), plus words seen on real boards. There are 183,129 words now.
- **Added** them as rare words, so the everyday words puzzles usually use still come first. Letter dice, Slide words and Crossword find more words, and Guess word includes them when you choose rare words. Word search is unchanged, because it looks for the words listed in the puzzle.
- **Checked** that every game's top answers are the same as before, and that no slurs came in with the new words. Thirteen were found in the word lists and left out, as before.

## 0.39 · 18 Dec 2026: Letter dice tested on 22 real screenshots
- **Tested** Letter dice screenshot reading on 22 screenshots from real games. Before this, only made-up examples had been tried. Every board, bonus square, die and score is now read correctly.
- **Fixed** one letter going missing when you'd started building a word. Dice next to each other in the word are found as one wide piece, so one letter was lost. This happened on all 9 such screenshots.
- **Fixed** the word you're building being read as bonus squares. The game shows that word in light blue in every row, and that blue was taken for QL squares.
- **Fixed** scores from an earlier screenshot being kept when a notification hides the new ones. Another game's scores are now cleared, and the page asks you to type them in.

## 0.38 · 16 Dec 2026: install it, use it offline, fix a letter with a tap
- **Added** WordWise as an installable app. Browsers that support it show an **Install** button under the solver. iPhones show how to add it to the home screen.
- **Added** offline use. After one visit with internet, Guess word and Word search work without it. The other games do too once opened, and the installed app saves everything.
- **Added** sharing to WordWise on Android. With the app installed, share a screenshot from the gallery, choose WordWise, and pick the game it's from.
- **Added** tapping a letter in a word search. It shows the words that run through it and lets you correct a wrong letter without retyping the grid.
- **Added** **Bring back last game** in Letter dice, in case "Start a new game" is tapped by accident.
- **Changed** the page to open on the game you used last. New visitors still start on Guess word. The left and right arrow keys also move between games.
- **Fixed** a word search row shifting sideways when the scan couldn't read one of its letters. That letter now shows as **?** in its own place.
- **Fixed** the feedback box touching the edges of the screen on phones.
- **Checked and kept:** the Guess word suggestions. Over 150 test games they took 3.75 guesses on average, against 3.97 for a formula we were offered.

## 0.37 · 16 Dec 2026: free while in beta
- **Changed** the Pricing section to a short "Free while in beta" message, with buttons to start solving or share feedback. The old section showed sample prices for plans nobody could buy yet.
- **Removed** the Pricing link from the menu.

## 0.36 · 16 Dec 2026: faster opening and scans that don't freeze
- **Changed** word search scans to run in the background, so the page no longer freezes. On a computer slowed down to act like a phone, the longest freeze went from about 12 seconds to 0.1. Scans take about as long as before.
  - Choosing a new picture stops the old scan and reads the new one.
  - Browsers that can't do this, such as iPhones older than iOS 16.4, scan the way they always did.
- **Changed** what loads when the page opens. Guess word now gets only the 5-letter words (23 KB instead of 475 KB). The other games load the full list when opened, and that download is 37% smaller (299 KB).
- **Changed** each game to get ready when you first open it. Before, Letter dice worked out its moves on every visit, which froze the page as it opened.
- **Added** **Select the puzzle in the picture** for when a word search scan fails or finds few words. Drag a box around the puzzle and scan only that part. This makes computer and tablet screenshots work.
- **Tested** against the version before: scans are just as accurate, and Guess word, Letter dice, Slide words and Crossword give the same answers.
- **Tried and left out**, because they made scans worse: shrinking screenshots to 900 pixels, and giving extra weight to the corners of letters.

## 0.35 · 16 Dec 2026: suggest an improvement
- **Added** a **Suggest an improvement** button next to Report a problem. It opens an email with the subject "WordWise idea", so ideas and problems are easy to tell apart.

## 0.34 · 16 Dec 2026: report a problem
- **Added** a **Report a problem** button under the solver, on every game. It opens an email to wordwise.fb@gmail.com.
  - The email already says which game was open, what the page said after a scan, the screen size, the browser and when the page was last updated. People can see all of it before they send.
  - Screenshots have to be attached by hand, because a website can't attach them.
  - **Copy address** is there for anyone whose email app doesn't open.

## 0.33 · 16 Dec 2026: visitor counter
- **Added** an anonymous visitor counter (GoatCounter) to the live site. It uses no cookies, and it never sees screenshots or typed letters.
  - It only runs on the live site, so the Claude page and test copies aren't counted.
  - If an ad blocker stops it, the solvers and scanning work as normal.
  - To stop counting your own visits, open `https://dielzsteven.github.io/Wordwise/#toggle-goatcounter` once in each browser you use.
- **Added** "Do you count visitors?" to the FAQ.

## 0.32 · 16 Dec 2026: games in a new order
- **Changed** the order of the game tabs to put the most used first: Guess word, Letter dice, Word search, Slide words, Crossword.
- **Changed** the page to open on **Guess word**. Before, it opened on Word search.
- **Changed** the heading above the intro, the Free plan and the README to list the games in the same order.
- **Checked** the live site in Firefox on a PC: word search scans read both real puzzles correctly.

## 0.31 · 16 Dec 2026: clearer pricing before sharing with friends
- **Changed** the "Most popular" label on the Ad-free plan to "Coming soon", because nobody can buy it yet.
- **Changed** "Unscrambler and Wordle helper" to "Word unscrambler". Wordle is a brand name, and the Free plan already has a 5-letter word helper.
- **Changed** "Small banner ads" in the Free plan to "No ads right now (small banners may come later)", because the site has no ads.

## 0.30 · 16 Dec 2026: word search scans any colour theme
- **Added** a second way of reading Word search screenshots that doesn't depend on colour, because games change their colours at any time. Before, the scan needed dark letters on a light grid.
  - It looks for letter-sized shapes in even rows and columns, whatever the colours: dark themes, coloured letters, gradients, tiled squares and low contrast.
  - It reads words you've already found, even when the game changes the colour of those letters.
  - It finds the word list by checking which nearby words are in the grid, so it also works when the list is below the grid. Titles and adverts are ignored.
  - The quick reader still goes first. The new one steps in when something looks unclear, so scans in unusual colours take a little longer.
- **Tested:**
  - Your two real puzzles recoloured 20 ways each, plus the originals: 42 of 42 read perfectly. Before, only the 2 originals did.
  - 60 made-up puzzles in random colours: 57 read perfectly. Before, none did.
  - *From your game:* DOGGEREL now reads correctly, so "It starts with a dog" has nothing to check.
- **Not yet:** very decorative or serif lettering, and colours so close that the letters are hard to see.

## 0.29 · 16 Dec 2026: "you can delete the screenshot" note
- **Added** a green note to Word search once a scan is finished with: "All 12 words found. The puzzle stays here, so you can delete the screenshot."
  - It only shows when every word is found and there's nothing left to check. It never shows after a failed scan or for the sample puzzle.
  - Tap **Got it** to close it.
- **Checked** a second real puzzle, "It starts with a cat", where the letters are taller than the white pills behind them. The whole grid and all 12 words read correctly at 8 sizes.

## 0.28 · 16 Dec 2026: check doubtful words after a scan
- **Added** a **Check these words** list to Word search. After a scan it shows each word the scanner wasn't sure of: ones it corrected to match the grid, and ones that aren't in the grid.
  - Each one sits next to a picture of that word cut from your screenshot, so you can compare them without reopening the photo.
  - Tap **It's right**, or type the correct spelling and tap **Save**. Empty the box to remove a word.
  - These words also get a **?** and a yellow background in the word list. The list is still there if you reload the page.
- **Fixed** the whole word list being missed on some screenshots. The soft top edge of the grid was mistaken for the word panel.
  - *From your game:* "It starts with a dog" now reads all 12 words. Before, it read none. Checked at 8 sizes.
- **Fixed** your own puzzle being called "Sample puzzle" after a reload.
- **Tested** on 426 made-up screenshots: leaving out one extra-heavy font, all 17 wrongly read words were flagged, and about 1 in 100 correct words was flagged too.

## 0.27 · 16 Dec 2026: word search reads touching letters
- **Fixed** words in the word list whose letters touch or overlap (like the P-A-T-T in PATTERN, which came out as "ERN"). The scanner could only split pairs. It now splits any number of joined letters.
- **Fixed** lines missing from the word list when a line was full of T's. The crossbars made it look like the edge of the panel, so everything above was skipped.
- **Fixed** the spelling correction shortening short words to a random match in the grid. It now tries the same length first, then one letter longer, and only drops a letter from words of 6 or more.
- **Tested** on 426 made-up screenshots (13 font styles, normal to very tight letter spacing). On the 216 kept aside for the final check, words read correctly went from 60% to 94%. Most of the remaining misses are in one extra-heavy font.

## 0.26 · 16 Dec 2026: undo, quicker answers and a labelled example in Slide words
- **Added** an **Undo** button. It puts back a word you tapped by mistake, a removed column, or everything cleared by Start over or a new scan.
- **Changed** the order of the tab so answers are easier to reach:
  - After a scan, the words come straight after the round. *From your game:* all 12 words now fit on the first screen.
  - In Type it in, the column boxes come first and the how-to guide is folded under **Show**.
- **Added** an **Example puzzle** label with a **Clear it** button, so new visitors know the sample letters aren't theirs.
- **Fixed** "1 3-letter words" to "1 3-letter word". Empty columns now say "Fill in every column to see words."
- **Fixed** the first scan saying your found words were cleared when they were only the example's.

## 0.25 · 16 Dec 2026: screenshot scan for Slide words
- **Added** a **Scan a screenshot / Type it in** switch to the Slide words tab, the same as Word search and Letter dice. Your choice is remembered.
- The scan finds the yellow row and the tiles above and below it, then fills in every column for you. Locked columns are skipped. Nothing is uploaded.
  - *From your game:* it reads PAFL, ALE, WARO and lists 12 words.
  - Checked on your screenshot at 5 sizes, plus 64 made-up boards with 3 to 7 columns.
- When a new column unlocks, scan again. If it's the same puzzle your found words are kept, and if it's a new puzzle they're cleared.

## 0.24 · 16 Dec 2026: re-roll chances as percentages
- **Changed** "good chance / fair chance / long shot" to a **percentage over the re-rolls you have left** (2 or 1).
- **Changed** the **Roll first** card. It now compares which dice to re-roll, and each percentage is your chance to fill **any** open row, not just to get one hoped-for word. Under each one it lists the best letters to hope for.
  - *Example:* TJRRUTF with the 6- and 7-square rows open: re-roll F, J, R and T for a 78% chance over 2 re-rolls, or 53% with 1 left.
  - Checked against 30,000 simulated turns for each of 24 cases. All were within about 1 point.
- **Changed** Re-roll ideas: each percentage is the chance of getting those exact letters, keeping any you need as they turn up. Spare dice are all re-rolled, not just one of them, which gives better odds. "Dice" is now "Need" (how many letters you need).
- **Fixed** overlapping text in the Roll first card on phones.
- **Fixed** the Your letters box cutting off the last letters on phones.
- **Added** a message when no word fits any open row, instead of an empty list.

## 0.23 · 16 Dec 2026: letter boxes for Crossword
- **Added** **Letter boxes** to the Crossword tab. Pick how many letters (2 to 15), then tap a box and type the letters you know. You don't need to type `_` any more.
  - Typing moves to the next box, and space skips one. Pasting a word or pattern fills the boxes.
  - Changing the length keeps your letters, and **Clear** starts again.
- **Kept** typed patterns under a **Type a pattern** switch, for `*` searches like `*ING`. Your letters carry over when you switch, and your choice is remembered.
- **Fixed** patterns typed with spaces or dashes: `C O S` and `C-O-S` now mean `C_O_S` (18 words). Before, they were read as COS. The tab also shows the pattern it searched for.
- **Added** **Show more** buttons, so you can reach every word in a long list. Before, it stopped at 300 in each group. Each group now starts with 60, so "Less common" is easier to reach.
- **Fixed** the "No words fit" hint. It only mentions the "can't be in it" and "must be in it" boxes when you've used them.
- **Fixed** "1 words fit" to "1 word fits".

## 0.22 · 16 Dec 2026: re-rolls left
- **Added** a **Re-rolls left** control (2 / 1 / 0) under your letters in the Letter dice tab.
- **Changed** the "Roll first" advice. It now only shows when you have a re-roll left:
  - With none left, the Smart pick tells you which word to play, even if it only part-fills a row.
  - The 7-square re-roll tip and the Re-roll ideas list also hide when you have none left.
- **Added** automatic counting. Scan the same board again with new letters and the count goes down by one. Playing a word sets it back to 2, and Undo restores it. Tap a number to correct it.
- **Not yet:** the scan doesn't read the squares on the game's Roll button. That needs sample screenshots showing 2, 1 and 0 re-rolls left.

## 0.21 · 16 Dec 2026: dice letters touching their points
- **Fixed** dice where the point value (like the 12 on an H) touches the top-right of the letter. The scanner read the two as one shape (H became R). It now trims off ink that sits only at the top right before reading the letter.
  - *From your game:* ZXTNIHD now reads correctly.
  - The same fix corrected an older screenshot where an M (worth 20) was read as V.
  - All other 31 screenshots read the same as before.

## 0.20 · 16 Dec 2026: type-it-in option for Letter dice
- **Added** a **Scan a screenshot / Type it in** switch to the Letter dice tab, the same as Word search.
- **Type it in** hides the scan box and shows a step-by-step guide:
  1. **Board shape:** set the squares in each row with − / +, and add or remove rows.
  2. **Bonus squares:** tap a square on the board and pick DL, TL, QL, DW, TW or QW.
  3. **Rows already played:** tap Open to mark a row Full or Part.
  4. **Your letters:** type your dice.
  5. **Scores** (optional), so the Smart pick plays to win.
- **Changed:** in Type mode the board is always editable, so there's no need to tap Edit board. Your choice of Scan or Type is remembered.

## 0.19 · 16 Dec 2026: tidier dice tab
- **Removed** the layout preset buttons (3-4-5-6-7 and 3-3-4-5-5) from Edit board, because boards come in many shapes. The scan reads your actual board, and "Row sizes" is still there if a scan gets one wrong.
- **Changed:** in "Best words for each row" and "Re-roll ideas", each row's group (4-, 5-, 6-, 7-square rows…) now folds under its own **Show** button. Groups you open stay open when you re-sort.

## 0.18 · 16 Dec 2026: fill rows first, pinned board, shorter page
- **Changed** the Smart pick to **fill a row whenever it can**. A part-filled row can never be filled later, so it gives up the +25 / +50 / +100 bonus.
  - *From your game:* EATYTEA now gets TYEE filling row 2 (72 pts), not TYEE dumped in the 7-square row.
  - The only part-filled play it suggests is on your very last move.
- **Added** a **Roll first** card when no word fills any row. It lists your three best re-rolls (which dice, which letters you need, the word, its points and your chance), plus a fallback word if you're out of rolls.
- **Added** a **pinned mini board** under your letters:
  - Filled rows show yellow, and bonus squares show their colours.
  - The suggested word is ghosted into its row, so you can see where it lands without scrolling.
  - It also shows the move number and both scores. Tap **Board ▴** to hide it.
- **Changed:** "Best words for each row" and "Re-roll ideas" are now folded sections (tap Show). The page is about a third shorter.
- **Added** a round **↑** button that appears once you scroll down and takes you back to the top of the solver.

## 0.17 · 16 Dec 2026: clearer, more realistic opponent forecast
- **Changed** the score line to separate now from later: "Now: you 60, them 105 (2 of 5 moves played). Forecast for their final score, after their last 3 moves: about 380."
- **Added:** the scan now reads **which** rows the opponent has filled (from the Them column), not just how many. Their forecast uses the rows they actually have left.
- **Fixed** forecasts that ran too high after a strong start. One big early move (like a 44 in the 7-square row) now only nudges how good the planner thinks they are.
  - *From your game:* the forecast dropped from about 480 to about 380.

## 0.16 · 16 Dec 2026: opponent's moves from the scan
- **Fixed** the opponent's move count. The scan now counts the filled boxes in the "Them" column, instead of assuming they've played as many moves as you.
  - *From your game:* Mai_Linh had played 3 moves, not 4, so your win chance was 46%, not 97%.
  - Checked on 30 past screenshots.
- **Fixed** phones keeping an old copy of the scanner after an update. The page now asks for the newest version.

## 0.15 · 15 Dec 2026: rethink of the 6-square row
- **Changed** how the planner judges hard rows. Every move you leave a row open is another chance to roll a word for it:
  - **6-square row:** about 4 rolls in 10 give a 6-letter word. Over four moves that's about 99 times in 100, so it can wait.
  - **7-square row:** under 1 roll in 10 gives a 7-letter word. Even over four moves it's only about 1 in 2, so it's still played as soon as you can.
  - *From your feedback:* on the DTRETEH board it now plays a plain 3-letter row first instead of TETHER.
- **Changed** the Smart pick to prefer common words. A rare word must be clearly better (by more than 3 points) to be picked.

## 0.14 · 15 Dec 2026: play to win against your opponent (Letter dice)
- **Added** scores to the dice tab: You, Them, and how many moves they've played.
  - The dice scan now reads both scores from the top of your screenshot. It's checked on 25 past screenshots.
  - Your score goes up when you tap Play, and Undo takes it back.
- **Changed** the Smart pick to **best chance to win** when the opponent's score is known:
  - It shows their likely final score and your chance to win.
  - When you're ahead it prefers safe moves (lock in rows and the row bonus). When you're behind it prefers bolder ones.
  - The opponent's skill is estimated from how they've scored so far, judged against a sensible game plan.
- **Changed** the Smart pick explanation when it fills a long row early: it now says why. For example, "6-letter words only turn up about 7 turns in 10, so take it while you have one."
- **Fixed** the scanner reading a 3 as a 5 in scores.

## 0.13 · 15 Dec 2026: Score check for bonus-row games
- **Added** a **Score check** to the Guess word tab, for games where each row has a bonus (TW, TW, TW, DW, DW, then none):
  - Pick the row you're on, tap each spot to set its bonus (none → DL → TL), and enter the points needed for 3 stars.
  - Each word shows what it would score on that row.
  - A word that scores exactly the target is highlighted with a ★ and listed first.
- **Added** a "Most points" sort option.
- **Changed** Load example to a real puzzle: after DEAIR and LOUSE, with a 114-point target, it picks JOULE over BOULE.
- **Finding:** only the answer scores. You get its letter points with that row's TL/DL squares, times the row's TW or DW. Each row's squares appear only when you reach it. The 3-star target matched the answer's score on row 3 (JOULE: 132 on row 1, 120 on row 2, 114 on row 3).

## 0.12 · 15 Dec 2026: 5-letter finder upgrades
- **Added** a box for letters in the word when you don't know the spot ("Letters in the word, spot unknown").
- **Changed** the results:
  - The heading reads "Found N words".
  - Common words (likely answers) are bold and listed first. Rare words now show by default, in lighter text.
  - Letters you placed are green in each word, and your yellow letters are gold.
- **Added** five **suggested next words**, picked to rule out the most words.
- **Added** a **most common letters** chart for the words that fit. Letters you already know have green bars.
- **Added** **Browse by first or last letter**: tap a letter to see every word that starts or ends with it.

## 0.11 · 15 Dec 2026: Guess word becomes a 5-letter finder
- **Changed** the Guess word tab into a simple **5-letter word finder**, replacing the guess rows, points and bonus rows:
  - **Green:** 5 boxes for letters you know are in the right spot. Typing jumps to the next box.
  - **Yellow:** 5 boxes for letters in the word but not in that spot. A box can hold several letters.
  - **Grey:** one box for letters not in the word. A letter that is also green or yellow means "no extra copy".
- **Added** sorting: best guess first (most common letters) or A to Z, plus Include rare words and Show all.
- **Kept** the suggested narrowing word when several words still fit.
- **Changed** the example picture and the how-to panel to match. Load example: after CRANE, you get SHARE, SPARE, STARE, FLARE, GLARE, AWARE.

## 0.10 · 15 Dec 2026: better word search scanning
- **Fixed** scanning word searches whose word list is pale pink text on white pills (for example the "How cocoa powder is made" puzzle). The reader now adjusts to the text colour instead of only reading dark text.
- **Fixed** decorations under the grid (snow, trees) being read as an extra row, which also merged two columns.
- **Fixed** the word list picking up the screen background at the edges and the shadow under the panel.
- **Improved** smaller screenshots: two letters that touch (like TA or TT) are now split instead of read as a W.

## 0.9 · 14 Dec 2026 (late evening): Guess word tab
- **Added** a fifth tab, **Guess word**, for five-letter colour-clue puzzles. It was merged from the separate Guess Word solver built in another chat.
  - Type each guess, then tap tiles to set the colours: blue (not in the word), yellow (wrong spot) or green (right spot).
  - Shows every word that still fits, ranked by points for the current row. Row bonuses are TW, TW, TW, DW, DW, ×1, and you can mark TL tiles.
  - Words that reach your 3-star target get a ★.
  - Suggests the next guess that narrows the list fastest.
  - Tap a word to type it in. Includes Load example, Undo last row and New puzzle.
- **Changed:** Guess word now uses the same ENABLE word list as the other tools.
- **Changed:** on phones the tabs sit three over two. On a computer all five fit in one row.
- **Removed:** the game's brand name from the page description. It now says "guess-the-word puzzles".

## 0.8 · 14 Dec 2026 (late evening): layout and example pictures
- **Added** a small example picture to every tab, like the one on the dice scan box:
  - Word search: phone screenshot with tips.
  - Slide words: tile columns spelling WORDS.
  - Crossword: a gap turning into the pattern C_O_S.
  - Guess word: coloured guess rows.
- **Changed:** the game tabs are now at the very top of the page ("Which game are you playing?"). The intro, features, pricing and FAQ come after.

## 0.7 · 14 Dec 2026 (evening): Smart pick for Letter dice
- **Added** **Smart pick · best for the game.** It plans all 5 moves instead of grabbing the biggest score now:
  - Saves rows with word bonuses (DW/TW/QW) for later moves, when tiles are worth more.
  - Counts the +25 / +50 / +100 full-row bonus.
  - Each row shows when to play it: "best played now" or "best on move N".
  - Shows a note when another move is within 3 points.
- **Changed:** letter-bonus squares (DL/TL/QL) are now valued from simulated rolls. *Fix from your test:* on the IENGSLE board it now picks the plain 3rd row.
- **Added:** 7-square rows are filled as early as possible, because 7-letter words are hard to roll.
  - A word that fills the 7-square row is always the Smart pick.
  - From move 2, it suggests re-rolls that could make a 7-letter word.
  - The row is labelled "fill as soon as you can".

## 0.6 · 14 Dec 2026 (evening): easier Letter dice screen
- **Changed:** scanning a screenshot is now the main way in. The board editor is folded away until you need it.
- **Added:** tap **Play** on any word to place it, with **Undo**.
- **Added:** tap a square to choose its bonus from a pop-up. Layout presets for 3-4-5-6-7 and 3-3-4-5-5 boards.
- **Added:** top-pick cards (Highest score now, Fills the row, Safest word) and a "How scoring works" panel.

## 0.5 · 14 Dec 2026: dictionary, GitHub and downloads
- **Changed** the dictionary to **ENABLE** (about 168,000 words). Fix from your test: VIZ is gone, and words like DIZEN, FAZE and MENSCH work.
- **Removed** 81 slurs and a few borderline words from the word list.
- **Added:** the site is published on GitHub Pages (repo DielzSteven/Wordwise). The page file was renamed to `index.html`.
- **Added:** a downloadable package (WordWise.zip) with a README.

## 0.4 · 13–14 Dec 2026: Letter dice solver
- **Added** a **Letter dice** tab for the dice-rolling word game:
  - Rows of 3-4-5-6-7 squares and 5 moves. Tile points × move number.
  - Bonus squares: DL, TL, QL, DW, TW, QW.
  - Full-row bonus: +25 at 2 full rows, +50 at 4 and +100 at 5. Shorter words are allowed but don't count as a full row.
- **Added** re-roll ideas: which 1, 2 or 3 dice to re-roll for a 7-letter or better word, with the chance of success.
  - Shown as tables: 5 columns on a computer, 3 on a phone.
  - Shows every answer, with "Show more".
  - Sort by best bet, chance or points. The sort controls and your letters stay pinned while you scroll.
- **Added** screenshot scanning for dice boards. It reads the letters, rows, bonus squares and rows already used.
  - Says "roll first" when the dice still show "?".
  - Works with boards whose rows vary in length, like 3-3-4-5-5.

## 0.3 · 13 Dec 2026: WordWise site, crossword and names
- **Added** a full landing page: hero, features, how it works, pricing (coming soon), FAQ and footer.
- **Added** a **Crossword** pattern finder: type `C_O_S` and get every fitting word. You can also exclude or require letters.
- **Changed** names to avoid trademarks:
  - "Letter Lock" is now **Slide words**.
  - Game brand names were removed.
  - Footer: "Not affiliated with any game publisher."
- **Changed:** the word search example is now a bigger 12×12 grid with app words (LETTER, DICE, WORD, SEARCH, PUZZLE, SCORE, BONUS…).

## 0.2 · 13 Dec 2026: Word search solver
- **Added** a word search solver that finds words in all 8 directions.
- **Added** two ways in: **Scan** a screenshot (read on your phone, nothing uploaded) or **Type** the grid and word list.

## 0.1 · 13 Dec 2026: first solver
- **Added** the Letter Lock solver (now Slide words). It goes round by round from 3 letters up to 7 letters.

---

## Planned
- Option to delete a screenshot after it has been scanned (app version only, because a website can't delete photos from a phone).
- App Store / Play Store version.
- Paid plans for the app launch (the draft is in version 0.36).
