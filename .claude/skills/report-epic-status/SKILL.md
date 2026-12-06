---
name: report-epic-status
description: >-
  Use when reporting to the user — a routine status update, a PR on a tracked
  epic merging, or the user asking where an epic stands ("epic status", "where
  are we on #<n>?", "what's left"). Covers the message budget, what never goes
  in a report, how to ask the user a question, and the one-table epic status
  format.
---

# Report status to the user

## Reporting to the user

**Default shape of a chat message: the outcome first, then at most a handful of
lines.** Roughly 8 lines of prose is the budget for a routine status update; a
genuinely complex decision can run longer, but it has to earn every line past
that. The progress table the user asks for after each unit of work is exempt —
it is the requested format, not prose.

**Six things bloat these messages. None of them are information the user
lacks:**

- **Restating a subagent's report.** The orchestrator's job is the
  _conclusion_ — "#2987 landed, service green" — not a prose retelling of what
  the agent said it did.
- **Verification statistics.** "135 files / 730 tests, type-check green across
  all 11 tasks" is one word to the reader: green. Give numbers only when
  something failed, or when the user asked for them.
- **Narrating abandoned paths and internal reasoning.** Work the user never
  sees and cannot act on. Report the state that exists now.
- **Self-assessment and blame attribution.** "That came from my dispatch",
  "that's the right behaviour" — the user needs the decision, not a review of
  how it arose.
- **Repeating unchanged state.** Board status, epic counts and remaining
  sub-issue lists get one mention when they _change_.
- **Bundling an unrelated ask into a status update.** A stray "also, should I
  delete this label?" buried under a report gets missed or derails the thread.
  Hold it, or ask it on its own.

### Asking the user a question

**When a decision genuinely needs the user, ask it as a question — not as a
brief.** State the recommendation first, then the single fact that could change
it, then the question:

```
I'd apply it to all five call sites — the other four are byte-identical and
behaviour-preserving. Cost is four extra files on a prio:later ticket.
All five, or home only?
```

This does not license withholding a real tension — surfacing one stays
mandatory (`develop-feature` § "Mid-task decisions land in the ticket/spec
before work continues"). It governs the _length_ of the surfacing, not whether
it happens.

**One question per message.** If two decisions are pending, ask the blocking
one and hold the other until it is answered.

**Every question carries an urgency glyph**, because a question and a status
line look identical once they scroll past:

- 🟥 **Blocking** — work has stopped; nothing proceeds until the user answers.
- 🟧 **Needed soon** — work continues on a stated assumption that costs rework
  if it turns out wrong.
- ⬜ **Whenever** — a preference or a tidy-up; answering late costs nothing.

Squares, not the status lanes' discs, so the two systems never blur at terminal
size; red and orange are unused by the lanes. **🟥 means work actually stops.**
If the work carried on regardless, the question was not blocking — label it 🟧
and name the assumption.

### An open question is carried, not dropped

A question asked once and then buried under later messages lets work continue
on an assumption the user never confirmed, with nothing on screen showing it is
outstanding. So until it is answered:

- **Restate it as the last line of every message**, in one line, with its
  glyph — the last line is what sits directly above the user's input box.
- **Never resolve it by picking the best option.** A reply that addresses
  something else is not an answer; it stays open and stays carried.
- **If work continued past it, say what was assumed** in that same
  restatement, and whether the assumption is still cheap to reverse.
- **Drop the carry line only when the user actually answers it**, or
  explicitly waves it away — not on a topic change, a new instruction, or the
  question becoming awkward to repeat.

### Reporting epic status

**The table is the local orchestrator's report only.** A cloud session never
builds it — it has no `gh` and no board — and ends with its PR link.

**One format answers both triggers** — a PR on a tracked epic merging, and the
user asking where an epic stands ("epic status", "where are we on #2943?",
"what's left"). Same table either way; the opening sentence names the merge
when there was one and is dropped when there wasn't.

**The report is exactly:** that sentence, then **one table** carrying every
open ticket in the epic, grouped into three lanes by a band row. Nothing else
but the sweep offer below when the epic closes — no board recap, no verification statistics, no retelling of the `board-keeper`
report. Before answering a status question, dispatch `board-keeper` first
(`open-pull-request` "Board reconciliation") so the table is built from a reconciled board.

```
#2975 merged — the home page can now open with a heading instead of a hero.

| #                    | What                                | Scope                  | Model  | Note                         |
| -------------------- | ----------------------------------- | ---------------------- | ------ | ---------------------------- |
| 🟢 **Done**          |                                     |                        |        |                              |
| 2975                 | home page — headingSettings         | web                    |        | merged in #3001              |
| 🟡 **Parallel now**  |                                     |                        |        |                              |
| 2976                 | landing page                        | web                    | Opus   | `landing-page-view`          |
| 2977                 | blog list page                      | web                    | Sonnet | `blog-list-page`             |
| 2960                 | retire `blog_post`                  | studio                 | Sonnet | + seed migration             |
| 🔵 **Next, in order**|                                     |                        |        |                              |
| 2969                 | retire `BlogPageTemplate` props     | web                    | Sonnet | ⛓ stack on 2977              |
| 2988                 | rename `sectionHeader`              | studio + service + web | Sonnet | sequential — reds type-check |
```

**The `Model` column is read from the label, never judged:** `Opus` when the
ticket carries `model:opus` (`write-ticket` § "`model:opus`"), otherwise
`Sonnet`; a 🟢 row leaves it empty. It is the model a session for that ticket
starts on — pass it as the session's model when you start one.

**Mark a 🔵 row `⛓ stack on <#>` when it can ride a `gh stack` on the row above
it.** Dependency alone does not make a chain stackable: the **bottom** PR must
be green on `main` alone (`open-pull-request` "PR conventions" → "Stacked PRs"), so 2988 above — a rename that reds
`type-check` until every consumer lands — is unmarked. A `⛓` is a compile
claim, and an offer to the user, not a plan: marked or not, a 🔵 row ships
sequentially unless the user says to stack it.

**Lane order is fixed: 🟢 done, 🟡 parallel now, 🔵 next in order** — the
actionable lane above the queue behind it, and within 🔵 a blocker above what it
blocks. **The `Scope` column makes the 🟡 lane checkable:** tickets scoped `web`
are parallel-safe only as separate files, so a 🟡 lane whose rows share a scope
_and_ a file is a bug in the report. **Every dependency claim is derived** from
what the tickets touch — a shared file, a renamed symbol, a consumed type — never
from issue-number order; when unclear, say they are unordered, because a wrong
"blocks" sends a parallel dispatch into a collision.

**The three markers are the colour — never substitute other emoji.** Terminal
markdown renders no colour, ANSI escapes or HTML, so a band row is a normal row
with its label in the first cell and the rest empty (`<td colspan>` renders as
literal tags). Solid discs, not pictographs: a glyph like `🔜` all but vanishes
on a dark terminal, while one shape in three saturated hues reads the same on
any background.

**This table _is_ the progress table** the user asks for after each unit of
work. Regenerate it live from `gh` every time — a pasted snapshot from an
earlier turn is exactly the staleness it exists to prevent.

### When the merge closes the epic

**The one line allowed after the table: an offer to sweep.** When the table
has no 🟡 or 🔵 row left — the merge closed the epic's last sub-issue — end
the report with one question, carrying the ⬜ glyph:

```
⬜ Epic #2943 is closed. Run a refactor sweep on web and studio?
```

- **The layers are the table's `Scope` values**, each named once, minus any
  layer another open epic or an open PR is still changing (`refactor-sweep`
  "When to run").
- **It is an offer, never a start.** On a yes, run `refactor-sweep` once per
  named layer; without one, nothing runs and the offer is not repeated for
  that epic.
- No layer left to name, no line.
