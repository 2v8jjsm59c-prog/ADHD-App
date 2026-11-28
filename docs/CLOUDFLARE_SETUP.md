# Moving to Cloudflare: what's needed from you

Goal: private hosting with a login, then (later) a database and scheduled automation,
**all on Cloudflare's free plans**. Nothing here should cost money. If any screen asks for payment
details, **stop and check with Claude first**.

The current GitHub Pages version stays live and unchanged until the new one has been tested with your real data.

## What you need to do (about 20–30 minutes, once)

1. **Create a free Cloudflare account** at dash.cloudflare.com/sign-up.
   Use a strong, unique password and **turn on two-factor authentication** (Profile → Authentication).
2. **Connect the GitHub repository to Cloudflare Pages.**
   Workers & Pages → Create → Pages → Connect to Git → GitHub.
   When GitHub asks, choose **"Only select repositories"** → `ADHD-App`. This gives Cloudflare read access
   to this repository only. Claude will give exact build settings at that point; there is no build step.
3. **Set up Cloudflare Zero Trust** (the login service) on the **Free plan**, which allows up to 50 users.
   You'll be asked to choose a "team name", and anything works.
   ⚠️ *Unconfirmed:* Cloudflare may ask for a payment card even for the free plan. If it does, stop and tell Claude
   before entering anything; there are alternatives.
4. **Create the login rule** (Claude will walk you through it): only **your email address** may sign in,
   using a **one-time code emailed to you**. No new password to remember.

## What Claude will do

- Prepare the repository so Cloudflare can publish it (no change to how the app works).
- Give you step-by-step instructions for each screen, then check the result.
- Later (Phase 2): set up the database and scheduled jobs. If a Cloudflare access key is needed,
  you'll enter it in a secure form. **Never paste keys or passwords into the chat.**

## What you will NOT need

- A custom domain (the free `…pages.dev` address is fine)
- Any paid plan, card payment, or new app on your phone

## Go-live gates (each one is your decision)

| Gate | Check | Who |
|---|---|---|
| **G1** | New address works, and **someone else is blocked**: try it in a private browsing window on another device and confirm you are asked for a code that only your email receives | You + Claude |
| **G2** | Your data moved: fresh backup from the old app → import into the new one → task counts and a few spot checks match | You |
| **G3** | Use the new version as your main app for about a week, with the old one still available | You |
| **G4** | Fresh backup, then **make the GitHub repository private** (Settings → General → Danger zone → Change visibility). The old GitHub Pages address stops working at this point. | You |

## To confirm during setup

- Whether Cloudflare Access can protect the free `…pages.dev` address directly (expected; if not, there's a free workaround).
- Whether the Zero Trust free plan asks for a card.
- How many days of point-in-time restore the free database plan includes.
- GitHub's free plan includes 2,000 minutes a month of automated testing for private repositories.
  This app's tests take about 2 minutes per run, so normal use stays well inside that.
