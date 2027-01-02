# WordWise

A free word puzzle solver that runs in the browser.

## Tools

- **Guess word**: a 5-letter word finder. Enter green, yellow and grey letters to see every word that fits, plus the best next guess.
- **Letter dice**: scan or type your dice and board to get the best-scoring word for each row, plus re-roll ideas.
- **Word search**: scan a screenshot or type the grid and word list, and every word is highlighted in all 8 directions.
- **Slide words**: solve sliding-column rounds from 3 to 7 letters.
- **Crossword**: fill in the letters you know, or type a pattern like `C_O_S_O_D`, to find every word that fits.
- **Sudoku**: scan a screenshot or type the puzzle in. Next step shows the next move and explains it, or Solve it fills in the answer.

Screenshots are read on the device. Nothing is uploaded.

## Files

| File | What it is |
|---|---|
| `index.html` | The page itself |
| `style.css` | How it looks, one section per game |
| `app.js` | The games and their solvers |
| `ocr.js` | Reads word searches, dice boards and guesses from screenshots |
| `shapes.js` | What letters and digits look like in the games, one shape per line. `ocr.js` compares with these |
| `CHANGELOG.md` | Every change to WordWise, newest first |
| `words.json` | Word list (ENABLE, public domain, about 168,000 words, with slurs removed) |
| `dict.json`, `words5.json` | Smaller files the site loads, made from `words.json` by `node build-dict.js` |
| `manifest.webmanifest`, `icons/` | Name and icons for installing WordWise on a phone or computer |
| `android/` | The Android app: shows the live site and adds the "Last one" button. GitHub builds and tests it when this folder changes. `beta-key.jks` is a public key for test versions only: the Play Store version needs its own private one |
| `sw.js` | Makes the installed app work offline and receive shared screenshots. It needs no changes when the site is updated, unless a new file has to match the page: add that to `PARTS` |

## Run it

Open the site through a web server, not by double-clicking `index.html`. Browsers block loading the word files from a local file.

The code is laid out by [Prettier](https://prettier.io). Run `npx prettier --write .` before a commit, so a change shows up as just the lines you changed.

After changing `words.json`, run `node build-dict.js` to rebuild the two smaller files.

- **GitHub Pages:** go to Settings > Pages and choose "Deploy from a branch", then `main` and `/ (root)`.
- **On a computer:** run `python3 -m http.server` in this folder, then open http://localhost:8000.

Not affiliated with any game publisher.

## Moving to your own domain

Installing, offline use and shared screenshots work on any https address. Two things still name `dielzsteven.github.io` and need the new one: the visitor counter at the end of `index.html`, and `HOST` and `PATH` in `android/MainActivity.java`.
