# Backup and recovery

Your tasks exist in **one place only: your iPhone**, inside the Tiny Wins home-screen app.
There is no copy on GitHub or anywhere else. This guide covers how to protect them now,
and how they stay safe through each stage of the Chief of Staff work.

## 1. Make a backup now (and before every stage)

1. Open Tiny Wins **from the home-screen icon** (a Safari tab has its own, separate data).
2. Tap **★ Wins** → scroll to **Settings** → **Export backup**.
3. Save the `tinywins-YYYY-MM-DD.json` file, ideally to **iCloud Drive** in the Files app
   (Files → Downloads → long-press the file → Move → iCloud Drive).

Do this **before each stage goes live**, and weekly until automatic backups exist.
If tapping Export backup does nothing on your phone, say so and a "Copy everything" option will be added.

> The file contains every task, step, rating and your history. Treat it as private:
> don't upload it to GitHub or share it with services you haven't checked.

## 2. Check that a backup works (without risking your data)

Safari and the home-screen app keep separate data, so Safari is a safe place to test a restore:

1. Open the app address in a **Safari tab** (not the home-screen icon).
2. **★ Wins** → **Import** → choose the backup file.
3. Your tasks should appear. Your home-screen app is not affected.

## 3. Restoring your data

In the app: **★ Wins** → **Import** → choose your most recent backup file.
Import **replaces** what is currently in the app with the contents of the file.

## 4. Recovering the app itself

The version you have been using is preserved exactly as commit **`8cd6214`**
("Make the task stand out on the first-move screen in Focus", 3 November 2026).
It stays in the repository's history whatever changes later.

- **To see it:** github.com/2v8jjsm59c-prog/ADHD-App/tree/8cd6214
- **To restore it:** ask Claude to "restore the app to commit 8cd6214". The live app on GitHub Pages
  is published from the `claude/personal-todo-app-cgyfac` branch, so restoring means putting that
  branch back to this commit. Your data on the phone is not touched by code changes.
- **Optional, recommended:** give it a permanent label in GitHub. Repository → **Releases** →
  **Draft a new release** → **Choose a tag**, type `v1.0-tiny-wins` → **Target**: Recent commits → `8cd6214`
  → **Publish release**. (Claude's environment is not allowed to create tags on GitHub.)

## 5. How each stage protects your data

| Stage | What could go wrong | Protection |
|---|---|---|
| **1. Tests + pull request** | Nothing: the app itself does not change | Automated tests; recovery commit above |
| **2. New data model** | An upgrade bug could damage tasks | The upgrade writes to a **new storage slot** and never edits the old one, so the previous version can always read your untouched original. Automatic on-phone snapshots before any upgrade. Upgrade tested against realistic old data. |
| **3. Move to Cloudflare** | The new address starts with **no data**, because browsers keep data per web address | The GitHub Pages version **stays live** throughout. You move your data with Export → Import (or a one-tap "move my data" link) and compare task counts before relying on the new version. |
| **4. Repository made private** | GitHub Pages switches off for private repositories on your plan, so the old address stops working | Done **only after** the Cloudflare version has been used successfully with your real data, and a fresh backup has been taken. |
| **After Cloudflare** | Phone lost or reset | Your data is also held in the private database; Export/Import keeps working; the database's own restore feature as a further safety net (free-plan restore window to be confirmed at setup). |
