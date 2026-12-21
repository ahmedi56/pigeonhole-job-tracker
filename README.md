<!-- header -->
<div align="center">

# Pigeonhole

### Job application tracker

Job and scholarship application board with follow-up nudges

<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white"> <img alt="React" src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=white"> <img alt="dnd-kit" src="https://img.shields.io/badge/dnd--kit-5A67D8?style=for-the-badge"> <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white"> <img alt="License MIT" src="https://img.shields.io/badge/License%20MIT-2EA44F?style=for-the-badge">

[Features](#features) · [Run it](#run-it)

<br>

<!-- Add a screenshot: save it as screenshot.png in this folder -->
<img src="./screenshot.png" alt="Pigeonhole screenshot" width="820">

</div>

---

One board for every job, internship, fellowship and scholarship you're going for. Drag each application from "To apply" to "Applied", "Interview" and "Offer". Deadlines count down on a stamp, and after a week of silence the card reminds you to send a follow-up.

**Why it exists:** job seekers on Reddit and LinkedIn keep asking for a simple tracker that isn't a spreadsheet and doesn't need an account. Missing a deadline or forgetting to follow up are the two most common regrets.

## Features

- Drag and drop between five stages (dnd-kit), with keyboard support
- Applied date stamped automatically the first time a card leaves "To apply"
- Follow-up nudge after 7 days with no reply; "I followed up" resets the clock
- Deadline stamps turn red three days before and when missed
- Sent, interviews and reply rate at the top
- Notes and a link to the posting on each card
- Export everything to CSV
- Saved in the browser, nothing uploaded

## Stack

React 19 · TypeScript · Vite · @dnd-kit/core · Vitest + Testing Library

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

## License

MIT

---

<div align="center">

Made by <a href="https://github.com/ahmedi56">Ahmed Jatlaoui</a> · If this helped you, a ⭐ helps others find it.

</div>
