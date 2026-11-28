# Tiny Wins: an ADHD-friendly to-do app

A simple to-do app that runs on your phone. It's built around the hard parts of ADHD: **starting**, **finishing**, and **feeling like you made progress**.

## How it works

The app is designed mainly around **starting**, because that's where things get stuck.

1. **Brain dump.** Type anything into the box and hit Add. Don't sort it, just get it out of your head.
   - **Got a list already?** Tap **📋 Paste a list** (or just paste several lines into the box). Each line becomes a task, and indented lines, or bullets under a heading, become steps. Bullets, numbers and checkboxes are tidied up, and ticked items are skipped. A preview shows exactly what will be added. You can also pick a `.txt`, `.md` or `.csv` file (first column only).
2. **The purple card picks for you.** The top of the screen always shows *one* next tiny step, with a big **🚀 Start: 2 min** button. You don't have to decide what to do; tap "Not this one" to see a different task.
3. **Vague tasks get a first physical move.** If a task has no steps yet, the app asks *"What's the very first physical move?"* (open the laptop, find the document, pick up the phone…) and then launches it.
4. **3-2-1, go.** A short countdown and then a 2-minute timer. Starting earns XP and counts towards your streak, so you're rewarded for starting, not just for finishing.
5. **After 2 minutes:** "That was the hard part. Ride the momentum?" Choose **Keep going: 10 min**, Done, or Stop. Stopping after you've started is fine.
6. **🧱 I'm stuck** asks *why* and responds to the reason:
   - too big → make the first step smaller
   - not sure where to begin → a 2-minute "work out the first move" step
   - dreading it → only the first 2 minutes
   - boring → race a 10-minute clock
   - no energy → swap to a different task
7. **See the big picture.** Switch from **☰ List** to **▦ Overview** to see each task as a small tag with a short label, about 20–25 to a screen instead of 2–3. Tags are coloured by priority (red = Important or ASAP, amber = This week, ⚡ = Quick) and show step progress. Tap a tag to Start, mark it Done, add it to Today, or open its details. Labels are generated automatically; to set your own, open the task and fill in **Short label**.
8. **Search.** Tap **🔍 Search** to filter by any word in a task or its steps (accents and capitals don't matter). It also searches your finished items, so you can check whether you already did something.
9. **Prioritise (optional).** Open a task and rate it with one tap each: **Importance** (Low/Medium/High), **Urgency** (Whenever/This week/ASAP) and **Effort** (Quick/Medium/Big). Tap a rating again to clear it; unrated counts as medium. Use **Sort by** to order the list:
   - **Smart** (default): importance + urgency, with a nudge towards quick tasks
   - Most important / Most urgent / Easiest first
   - **Quick wins**: important *and* easy
   - Oldest / Newest

   While a task's box is open, changing its ratings won't move it. The list re-sorts when you close the box.

   The Start card follows your sort, so choosing "Easiest first" on a low-energy evening makes it suggest easy tasks. In "I'm stuck", **No energy** jumps straight to your easiest task.
10. **Pick 3 for today.** Star ☆ up to three tasks; these come first on the Start card.
11. **Celebrate.** Confetti, chimes, XP, a daily-goal ring, a streak, levels, and a **Done list** that shows what you started (🚀) and finished (✅ 🏁).

**Editing:** to change a task's wording, open it and tap **✏️** (next to the star), tap a tag in Overview and choose **✏️ Edit**, or tap **✏️ Edit** under the heading in Focus. To change a step, tap it.

Finished tasks leave your list. Tasks you decide not to do can be deleted ("Let it go"), with Undo.

## Running it

It's one HTML file with no build step and no account. Your data stays in your browser on that device.

- **On a computer:** open `index.html` in a browser.
- **On your iPhone (recommended):** host it via GitHub Pages (repo **Settings → Pages → Deploy from branch**), open the URL in Safari, then use **Share → Add to Home Screen**. It then works like an app, including offline.

Use **Wins → Export backup** now and then. Data lives on one device and is lost if you clear Safari's website data.

## Files

- `index.html`: the whole app (UI, logic, styles)
- `manifest.json`, `sw.js`, `icon*`: these let it install to your home screen and work offline

## Documents

- [Roadmap](docs/ROADMAP.md): the plan from Tiny Wins to Personal Chief of Staff
- [Backup and recovery](docs/BACKUP_AND_RECOVERY.md): how to protect your tasks, and restore the app or data
- [Data model](docs/DATA_MODEL.md): how tasks are stored now, and the proposed v2 with accountability
- [Moving to Cloudflare](docs/CLOUDFLARE_SETUP.md): what's needed from you for private hosting

## Automated tests

The tests open the app in an iPhone-sized browser and check every feature: capture, paste a list, steps,
Today, editing, ratings and sorting, Overview, search, Focus mode, backup export/import, layout, and that
data saved by the current version still loads. They run automatically on GitHub for every change
(the **Tests** check on a pull request).

To run them on a computer with Node.js 22:

```
npm ci
npx playwright install chromium
npm test
```

`npm run serve` serves the app locally at http://localhost:4173.

