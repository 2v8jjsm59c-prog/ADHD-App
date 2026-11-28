# Roadmap: from Tiny Wins to Personal Chief of Staff

Each stage is reviewed by you before the next one starts. **No paid service is introduced without your approval.**

## Principles

- Build on the existing app. Its capture, "first physical move", 2-minute start and rewards are the core.
- **Accountability is a core feature:** tough tone, morning and evening check-ins, tracked commitments,
  explicit challenges, no silent rescheduling, and a weekly report. See `DATA_MODEL.md` §4–5.
- **The AI researches, analyses and prepares. You approve anything consequential.** This is enforced in code,
  not only in the AI's instructions. Purchases, provider switches and investments are never executed by the app.
- Test every change automatically; keep a recovery path at every stage.

## Phase 0: Foundations (free)

| Stage | Contents | Status |
|---|---|---|
| **0.1** | Automated tests (23) and GitHub checks; backup/recovery guide; recovery commit `8cd6214`; this roadmap; data model proposal; **merge into `main`** | ← this pull request |
| **0.2** | Data model v2 with accountability fields; safe upgrade of existing data; automatic on-phone snapshots; code split into modules | next, after review |
| **0.3** | Cloudflare hosting with login (`CLOUDFLARE_SETUP.md`); move data; repository made private after gate G4 | needs your Cloudflare account |

## Phase 1: Chief of Staff and accountability, without AI (free)

- Life areas; statuses; due and follow-up dates; **"Waiting on…" with chase dates**; notes.
- **Morning and evening check-ins** (in-app; open on launch when due).
- Commitment tracking; overdue handling with decisions (complete / delegate / defer / abandon).
- **Third-postponement challenge**, vague-excuse challenges, stale-task challenges.
- Daily briefing: three most important actions, chosen by rules.
- **Weekly accountability report**, and a backlog chart showing the list shrinking.
- "Ask Claude" button: sends a structured request about a task to your existing Claude app.

## Phase 2: Private server and sync (free tier)

- Database behind the login; phone and laptop in sync; offline still works.
- Full event history stored server-side, which becomes the agent's memory.

## Phase 3: AI assistant (Claude API: **first paid item, needs your approval and a spending cap**)

- Conversational capture (typed or dictated): the AI creates, categorises, prioritises and breaks down tasks.
- Research with sources; drafts of emails, comparisons, forms and recommendations, all arriving as **proposals**.
- AI-written check-in challenges that use your history.

## Phase 4: Approval centre and notifications

- Proposal queue (Approve / Edit / Reject) with an audit trail.
- Gmail: approved emails become drafts, or are sent after a second confirmation.
- Push notifications for the check-ins (morning and evening) and for follow-ups that are due.

## Phase 5: Proactive operation

- Scheduled briefings, weekly report delivered automatically, drafted follow-up chasers, stale-task interventions.
