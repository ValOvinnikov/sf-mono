# Built platform screens are checked against their mock

Epic #8723, under #8338. Tickets: #8724 boards in the repo, #8725 a screen
renders in a real browser, #8726 labels and the drop tile, #8727 the comparison
and its CI job, #8728 Media as the first screen, #8729 the rule in the skills.

## The problem

A designed screen is accepted on the canvas, built from ticket text, and first
seen rendered by the owner. `pnpm verify`, `reviewer` and `correctness-reviewer`
read code; none of them renders a screen. The Media drop tile (#8701) and the
page form's raw label keys (#8479) both passed every gate.

## What is checked, and where

Two checks, each catching what the other cannot:

| Check               | Catches                                                            | Runs                                                  |
| ------------------- | ------------------------------------------------------------------ | ----------------------------------------------------- |
| Parity check        | A built screen whose layout, type or colour differs from its board | CI on a pull request, and `pnpm check:parity` locally |
| Missing label check | A screen printing a catalogue key instead of copy                  | `pnpm test` (in `pnpm verify`)                        |

## The parity check

- **Boards live in the repo.** Each canvas board is exported once as static HTML
  (no Claude Design runtime) to `docs/design-reference/content-editor/<Board>.html`.
  The canvas stays the place a design is agreed; the export is what tools read.
- **Each designed screen has a parity test.** `apps/platform` gets a second
  Vitest project that runs `*.parity.test.tsx` files in Chromium. A parity test
  renders the screen's view with a fixture that repeats the board's sample
  content, at the board's width. It needs no database and no sign-in, so it runs
  in CI. No Storybook is added: the platform has none, and the check needs only
  the rendering.
- **The test pairs the two.** It names the board, the viewport, and a list of
  elements: a name, matched to `data-parity="<name>"` on the board export, and how
  to find it on the screen (role and name, or test id).
- **The comparison.** The board is loaded beside the screen at the same width.
  For every named element it compares position and size relative to the content root,
  font size, weight and line height, text colour, background, border width,
  colour and radius, and padding. Lengths pass within 1px; colours must be equal.
  An element missing on either side fails.
- **The report is the review evidence.** One HTML page per run: board and build
  side by side per screen, and a row per failed element with both values. CI
  uploads it; the pull request links it.

A whole-image diff is not the gate: the board is hand-written HTML and the build
is real components, so anti-aliasing alone keeps it from zero. The element
comparison is strict where a whole-image diff would need a loose threshold.

## Partly built screens

A board is usually built by several tickets. A parity test names only the
elements built so far; each ticket adds its own. The report prints, per board,
the `data-parity` names no test covers yet, so "not built" is visible and is
never mistaken for "matches".

## The missing label check

- `custom-render` and the parity renderer give `next-intl` an `onError` that
  throws, so a test that renders a missing key fails.
- The `contentModel` catalogue test walks every type any section's editor opens,
  page types included.

## When it goes away

The comparison exists to get the designed screens built as drawn. When every
board's screen is built and accepted, the parity tests, the `Parity` job and the
board exports are removed in one change. The missing label check stays: it is an
ordinary test. Whether accepted screens then get a screenshot baseline against
later drift is decided at that point, not now.

## What this does not cover

- Faults that need real data or a signed-in session (a permission, a plan gate,
  an upload). The flow specs and manual tests keep those.
- Screens with no board. They follow `platform-ui-practices` as today.
- The shell. Sidebar and top bar are compared once, on their own, not per screen.
- `apps/web`. Its Storybook and contrast check exist already.

## Open points

- Browser mode is not set up on the platform and is unproven against its styles
  and server-only imports. The first ticket is that proof; Storybook is the
  fallback if it fails.
- Whether a cloud session's machine has Chromium for `pnpm check:parity` is not
  checked. If it has none, a cloud session relies on the CI run of its pull
  request, which a local session reads.
