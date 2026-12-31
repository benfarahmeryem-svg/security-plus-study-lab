# Security+ study lab

A free study app for the CompTIA Security+ exam (SY0-801, with SY0-701 domain weights available), plus the networking and systems skills behind it.

**Open the app: https://benfarahmeryem-svg.github.io/security-plus-study-lab/**

## What it includes

- 63 short lessons on networking, Linux, Windows and the five exam domains
- 421 original practice questions with explanations
- Timed mock exams (90 questions in 90 minutes) weighted like the real exam
- 23 hands-on labs, including firewall rules, simulated Linux and Windows terminals, network repair, packet captures, phishing analysis and subnetting
- 229 flashcards in six decks with spaced repetition
- A study plan built around your exam date

Progress is saved in your browser. The Tutor tab needs Claude, so it works only in the claude.ai version of this app.

## Install it on your phone

- **Android (Chrome):** open the link above, tap the menu, then **Install** or **Add to Home screen**.
- **iPhone (Safari):** open the link above, tap **Share**, then **Add to Home Screen**.

Open it once while online. After that, everything except the Tutor works offline. Progress stays on each device.

## Run it on your computer

Download the files and open `index.html`, or run `node serve.js` and go to http://localhost:48173. There is nothing to install or build.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page and styles |
| `app.js` | Navigation, quizzes, exams, flashcards, plan and saved progress |
| `labs.js` | Lab engines |
| `lessons.js` | Lessons, flashcards and lab content |
| `questions.js` | Question bank (add new questions at the end of a list) |
| `sw.js`, `manifest.webmanifest` | Offline use and installing on a phone |
| `serve.js` | Small local preview server |

## Notes

This is an independent project. It is not affiliated with or endorsed by CompTIA, and it contains no real exam questions. CompTIA and Security+ are trademarks of CompTIA. Check the official exam objectives before you book.

Built with Claude Code.
