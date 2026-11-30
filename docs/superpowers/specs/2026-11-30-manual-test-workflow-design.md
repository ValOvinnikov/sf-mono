# Manual-test workflow

Design for cutting the owner's time on manual tests. Agreed in discussion on
2026-11-30; nothing here is built. Each part lands through its own ticket, and
this doc is deleted once `write-ticket`, `develop-feature` and
`docs/context/` carry the shape.

## Problem

Every change that alters what a page shows or how it behaves ships with a
manual-test issue. Each one is run in its own local session, which seeds
content and then gives the owner one step per message. The owner's time grows
with the number of steps, not with the number of things that need a human eye.

- The issue template does not say who runs a step, so every step lands on the
  owner.
- The matrix (viewports, light and dark, brand variants, locales, signed in
  and out, plan) is mechanical repetition and none of it is automated.
- Seeds are invented per ticket and have lived in session scratchpads.
- `apps/web/e2e` holds two smoke specs; `apps/platform` has none.

## Decisions

- **Playwright runs in local sessions for now.** A cloud session reaches dev
  and installs a browser once the hosts are on the environment's allowlist,
  but Vercel's bot checkpoint on the dev web project stops automated runs.
- **No per-PR browser job.** A story screenshot job on every PR run would add
  13,000–22,000 Actions minutes a month.
- **Actions runs only a small smoke set**, as a second gate in the dev deploy
  workflow, next to the worker canary.
- **Dedicated QA tenants** are created from a committed seed at the dev reset
  (#8276), not before.

## Executor tags

Every step of a manual-test issue carries one tag, chosen when the issue is
written.

| Tag       | Meaning                                                                                         | Who acts                                    |
| --------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `[code]`  | Guaranteed by types, unit tests or Sanity defaults                                              | Session closes it with one line of evidence |
| `[agent]` | A machine can observe it: status codes, text, redirects, rows, logs, validation, keyboard paths | Session runs it and records evidence        |
| `[eye]`   | Needs judgement: layout, visual polish, motion                                                  | Owner, from a screenshot page               |
| `[human]` | Only the owner can do it: real inboxes, OAuth consoles, DNS, Stripe checkout                    | Owner, from one batched list                |

An `[agent]` pass always carries a screenshot or a query result, so the owner
can spot-check any of them.

## The flow

| Stage                     | Stays                                                                  | Changes                                                                                                                  |
| ------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1. Plan                   | Tickets and a manual-test issue filed together                         | The issue names a QA fixture instead of a seed, and each step carries an executor tag                                    |
| 2. Start                  | Board to In Progress, branch from `main`                               | —                                                                                                                        |
| 3. Implement              | Layer agents, `test-writer`, stories for styling changes               | A flow that has been manually tested once before gets a Playwright spec against the fixtures, in the same branch         |
| 4. Verify and review      | `pnpm verify`, the reviewers, fix rounds                               | The reviewer's check for a UI change with no manual-test issue also checks the steps are tagged                          |
| 5. Commit, push, draft PR | Commit freely; push and PR each need approval                          | —                                                                                                                        |
| 6. CI and merge           | `CI` and `Workflow security` on the ready PR                           | —                                                                                                                        |
| 7. Dev deploy             | Owner dispatches Deploy Development; the worker canary gates promotion | A smoke set (sign-in, a tenant home page, onboarding's first step) is a second gate                                      |
| 8. Manual test            | Runs in a local session on dev                                         | One session sweeps every runnable issue: flow specs first, then `[agent]` steps with evidence, `[code]` steps by pointer |
| 9. Owner's part           | Final sign-off is the owner's                                          | One screenshot page per issue for `[eye]` steps, answered with failures only; one batched `[human]` list across issues   |
| 10. Close                 | Findings filed, issue and epic closed                                  | Content the issue added to a fixture is removed                                                                          |

## QA fixtures

| Tenant                          | Purpose                                                                   |
| ------------------------------- | ------------------------------------------------------------------------- |
| Growth, English default + Dutch | Main fixture: every module on its own page, posts, navigation, footer     |
| Growth, Dutch default + English | Default-locale behaviour and translated routes                            |
| Free                            | Plan gating, locked features, the "Powered by" mark                       |
| Docs site                       | Side nav, prev/next, asides                                               |
| Scratch                         | Destructive steps: archive, deprovision, plan changes, Stripe time travel |

One Growth tenant also carries the test custom domain.

- Fixtures are read-only for tests. An issue that needs extra content adds it
  under its own `qa.<issue>.*` ids on its own page and removes it at close.
- Destructive steps run only on the scratch tenant, which any session may
  reset.
- The seed is committed with fixed document ids, so re-running it restores a
  tenant instead of duplicating content.
- Playwright specs target the fixtures. The default dev site has no posts,
  which is why `post-detail.spec` skips there today.

## Signing in for tests

Platform pages and signed-in site pages need a session. Two ways, by stage:

- **Until the fixtures exist:** the owner signs in once in the session's
  browser pane and the session drives from there. One role, a live session
  only, not usable in a Playwright run.
- **With the fixtures:** a seeded session per QA user, with no inbox and no
  change to the sign-in code.

A seeded session works because `@shinefold/auth` uses the database session
strategy: being signed in is a `sessions` row plus a matching cookie. The row
is keyed by the SHA-256 of the token and stamped with the app that issued it.
The seed script creates a random token, inserts its hash as a session for a
QA user, and hands the raw token to the browser as that app's session cookie
(`__Secure-authjs.platform.session-token` on the platform).

One user and one session per role the tests need:

| Side         | Users                                                            |
| ------------ | ---------------------------------------------------------------- |
| Operators    | Super admin, admin, moderator                                    |
| Tenants      | The owner of each fixture, and an editor on one of them          |
| Site readers | A reader per fixture, stamped for the site app, not the platform |

- The script creates users through the real `@shinefold/db` query functions,
  as `db:seed-admin` does, because user emails are stored encrypted.
- It refuses to run unless it is pointed at the dev database. Production is a
  separate Neon project.
- A dev-only sign-in route or provider is rejected: it adds an auth path that
  must never reach production.

A seeded session skips the sign-in flow itself, so the magic-link email,
Google and GitHub sign-in and invite emails each keep one real check per
release, as `[human]` steps.

## Production releases

The flow above is dev only. Production has no fixtures, no baseline on the
first release, and real data, so nothing seeded or destructive runs there.

| Stage          | First release                                                                                                | Later releases                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Before release | Every manual-test issue closed on dev, at the commit being released                                          | Same                                                            |
| After release  | Read-only smoke on the real sites (marketing, help centre, platform sign-in): status, render, console errors | Same                                                            |
| Owner's part   | One look at the live sites                                                                                   | Same, plus an optional screenshot diff against the last release |

## Order of work

1. **Docs only:** executor tags in the manual-test template (`write-ticket`),
   the sweep and screenshot-page rules in `develop-feature`. Usable on the
   next issue; `## Seed` stays until the fixtures exist.
2. **Fixtures:** the committed seed, the five tenants and the QA users with
   their seeded sessions, at the #8276 dev reset.
3. **Specs:** Playwright flow specs against the fixtures, the smoke gate in
   the dev deploy workflow, and the read-only production smoke.

## Open

- **Cloud runs.** Which Vercel setting issues the bot challenge on web-dev is
  not identified, so the sanctioned way past it for automated traffic is
  unconfirmed.
- **Story screenshot diffs.** Deferred. If wanted, they run after the dev
  deploy, with baselines generated on Linux.

## Cost

About 400 Actions minutes a month for the smoke gate at 76 dev deploys a
month and five minutes a run; under $2 on Avrea's 2 vCPU runner. Local runs
cost no Actions minutes.
