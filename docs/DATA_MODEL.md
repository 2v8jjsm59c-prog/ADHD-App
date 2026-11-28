# Data model v2: proposal for review (Stage 2)

Status: **proposal, not yet implemented.** Today the app uses the v1 model described in section 1.
v2 adds what a Chief of Staff needs, with **accountability built in from the start**, and is
shaped so it can later move to a server database without being redesigned.

## 1. Today (v1)

One JSON object in browser storage under the key `tinywins.v1`:

| Field | Contents |
|---|---|
| `tasks[]` | `id, title, created, today, steps[{id,title,done}], imp, urg, effort, short` |
| `log[]` | `{title, parent, kind: start|step|task, at, day, xp}`; last 500 only |
| `xp`, `streak`, `settings`, `focus` | points, streak, preferences, current timer |

Gaps: finished tasks are deleted; no dates, statuses, areas, notes or history of decisions.

## 2. Principles

1. **Nothing is lost.** Completed and abandoned tasks are archived, not deleted.
2. **Every change is recorded** as an event, giving persistent memory and the raw material for reports.
3. **No silent rescheduling.** A missed date stays missed until *you* decide what happens.
4. **Ready for sync.** Every record has an `id` and `updatedAt`; deletions are recorded, not erased.
5. **Safe upgrade.** v2 is written to a new key (`tinywins.v2`). The v1 data is never modified, so the
   previous app version can still read it if we need to roll back.

## 3. Tasks

| Field | Type | Purpose |
|---|---|---|
| `id`, `title`, `short`, `steps[]` | as today | steps gain `createdAt`, `doneAt` |
| `imp`, `urg`, `effort` | 1–3 or null | as today |
| `today` | boolean | as today (one of up to three daily commitments) |
| `notes` | text | references, phone numbers, context |
| `area` | text | e.g. Finances, Household, Kids, Insurance, Work-admin |
| `status` | `inbox` · `next` · `waiting` · `scheduled` · `done` · `dropped` | |
| `dueAt` | date or null | a real deadline |
| `waitingOn` | `{who, what, since}` or null | e.g. "Aviva: reimbursement decision, since 3 Mar" |
| `followUpAt` | date or null | when to chase |
| `delegatedTo` | text or null | |
| `postponeCount` | number | how many times the date or commitment has been pushed back |
| `createdAt`, `updatedAt`, `lastTouchedAt` | timestamps | `lastTouchedAt` drives "stale task" challenges |
| `completedAt`, `droppedAt`, `dropReason` | | archive information |
| `source` | `manual` · `paste` · `ai` | where it came from |

## 4. Accountability records

**Commitment**: a promise to do something by a time.
Made when you choose your Today tasks in the morning check-in, or set a due date.

```
{ id, taskId, madeAt, dueBy, madeIn: morning|evening|manual,
  status: open|kept|missed|renegotiated, resolvedAt, note }
```

**Postponement**: every time a date or commitment is moved.

```
{ id, taskId, at, from, to, reason, count }   // count = 1st, 2nd, 3rd…
```

**Check-in**: a morning or evening session.

```
{ id, kind: morning|evening, date, startedAt, completedAt, skipped,
  decisions: [{ taskId, decision: complete|delegate|defer|abandon|done|progress, reason }] }
```

**Challenge**: when the app pushes back, and how you responded.

```
{ id, taskId, at, trigger: third_postponement|stale|overdue|vague_reason,
  message, response: did_2_minutes|broke_down|delegated|abandoned|deferred_anyway, reason }
```

**Weekly report**: a stored snapshot, so trends can be compared week to week.

```
{ id, weekStart, generatedAt,
  metrics: { commitmentsMade, kept, missed, keptRate, deadlinesMissed, postponements,
             repeatPostponers[], opened, closed, dropped, backlogStart, backlogEnd,
             oldestOpen[], waitingOverdue[], checkInsDone /14 } }
```

**Event log** (append-only; replaces `log` and keeps it for the Wins page):

```
{ id, at, taskId, type, data }
type: created, edited, step_added, step_done, started, completed, dropped, delegated,
      status_changed, due_set, postponed, commitment_made, commitment_kept, commitment_missed,
      checkin_completed, checkin_skipped, challenge_shown, challenge_answered
```

**Settings additions**

```
accountability: { tone: 'tough', morningAt: '07:30', eveningAt: '21:00',
                  challengeAfterPostponements: 3, weeklyReportDay: 'Sunday' }
```

## 5. Accountability rules

1. **Overdue stays overdue.** Missed dates are never moved automatically. They head the next check-in.
2. **Every unfinished commitment needs a decision** at the evening check-in:
   **Complete** (recommit to a date: counts as a postponement), **Delegate** (to whom, plus a chase date;
   the task becomes *Waiting*), **Defer** (new date **and** a reason required), or **Abandon** (reason
   required; archived and counted as a decision, not a failure).
3. **Third postponement → explicit challenge.** The app shows the history. For example:
   *"You've moved this three times: 3, 10 and 18 Nov. Your reasons: 'busy', 'busy', 'tomorrow'. What's really stopping you?"*
   It then offers: **do 2 minutes now**, **break it down**, **delegate**, or **drop it**.
   Deferring again is possible but needs a specific reason, and is recorded as such.
4. **Vague reasons are questioned.** "Busy", "no time", "later" and "tomorrow" get a follow-up question.
   This starts as simple rules and gets smarter with AI later.
5. **Stale tasks are challenged.** Untouched for 30 days: break down, schedule, delegate or drop.
6. **Tone: tough, as chosen.** Direct and specific, never insulting. The tone can be changed in settings.
7. **Two check-ins a day.** The morning check-in deals with overdue items, chooses up to three commitments,
   and sets the first physical move for #1. The evening check-in resolves every commitment, captures new
   items and previews tomorrow. Until notifications exist (Phase 4), the app opens on a due check-in
   when you launch it.
8. **The weekly accountability report** covers commitments kept against made, missed deadlines, repeat
   postponers, opened against closed, backlog change, the oldest open items, waiting items overdue for a
   chase, and check-ins completed out of 14.

## 6. Upgrading your existing data (v1 → v2)

| v1 | v2 |
|---|---|
| task fields | kept unchanged; `status` = `next`; `createdAt` = `created`; `postponeCount` = 0 |
| `today` | kept, and a commitment is created for today |
| `log` entries | converted to events (`started`, `step_done`, `completed`) |
| `xp`, `streak`, `settings` | kept, with the new settings added |

The upgrade is covered by an automated test using realistic v1 data (`tests/fixtures/state-v1.json`).
Before upgrading, a snapshot of the v1 data is kept on the phone.

## 7. Later phases (shape only; not built in Stage 2)

- **Server (Phase 2):** each record type becomes a database table with the same fields. On-phone data
  syncs with it, and the phone keeps working offline.
- **Approval centre (Phase 4):**
  ```
  proposals: { id, taskId, kind: email|form|comparison|purchase|switch|investment|other,
               payload, createdBy: ai|user, status: proposed|approved|rejected|executed|failed,
               approvedAt, executedAt, audit[] }
  ```
  Only an explicit approval can move a proposal to `executed`. The AI can create proposals,
  never approve them. Purchases, provider switches and investments are never executed by the
  app at all: it prepares, and you act.
