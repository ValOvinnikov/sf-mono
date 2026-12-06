# AI assistance design

The design behind epic #8901, "optional AI assistance fills a post's routine fields". The canvas is https://claude.ai/artifact/QrRXRvABaRUqUpwTa9psGM; this epic builds from four of its boards, exported to `docs/design-reference/content-editor/`: `AiField.html`, `AiPublish.html`, `AiPhone.html` and `AiMark.html`. Layout, elements, states and copy are the boards'; this page says which ticket builds which part and records the decisions the boards carry.

## What the boards decide

- **A suggestion is ordinary text in an ordinary field.** A person keeps it, edits it or clears it, and every field AI can fill can be typed by hand.
- **Suggest shows only on a field that is empty or still holds a suggestion** (then it reads "Suggest again"). A field a person typed has no button, so AI never changes what a person wrote.
- **The mark goes on Keep, any edit, or Clear.** A marked field is tinted and carries "Suggested". Keep accepts the text unchanged; one typed character does the same; Clear empties the field. From then on it is an ordinary field.
- **While a suggestion is written** the button keeps its size and place, the field is read-only, and the rest of the form stays usable.
- **A failed try uses no assist.** Its message goes on the next try or the first typed character.
- **With the month's assists used up** the button is disabled with the date more arrive and a link to the plans. The field itself is never locked.
- **Off means no AI anywhere.** No button, mark, count or mention of AI renders, nothing is sent to AI, and the post summary stops being written too. Text suggested earlier stays as plain text.
- **Automatic fills at Publish.** The dialog lists the empty fields with a ticked "Fill these N fields with AI" box; unticking publishes with them empty. The filled fields go live with the post, and the post then offers Review and Keep all.
- **Topic and tags come only from the ones the site already has.** A suggested tag is added only when pressed; when none fits the card says so. AI never creates a tag or topic.
- **One shared count.** "AI assists this month" replaces the takeaways count on the Summary card: Free 40, Starter 200, Growth 800 (owner, 4 December 2026). One assist is one field filled or one summary written. The boards show Starter's 200.
- **The mark and the spinner.** The AI mark is a four-point spark with the wordmark's folded "o" beside it, always next to a word. The AI spinner is the shared spinner's motion with the spark turning beside it, and takes the same box as the mark.

## How the boards are compared

The three 1280px boards are sheets of states, not whole screens. Each board's sheet is its `data-parity-root`, and each named state sits in a cell marked `data-parity-anchor`, so a parity test positions an element from its cell and not from the page. A cell is narrower than the built screen's card, so a test that renders the element at full width leaves width out of the comparison. `AiPhone` is one phone screen with its scroll area as the root.

`PARITY_BOARD.AI_PUBLISH` is the only key among these boards so far; the first ticket to compare against each other board adds its key.

## Which ticket builds what

### AiField

| Cell (`data-parity-anchor`) | Element (`data-parity`)                                                                     | Ticket |
| --------------------------- | ------------------------------------------------------------------------------------------- | ------ |
| `at-rest`                   | `field-rest`, `suggest-button`                                                              | #8908  |
| `writing`                   | `field-writing`, `writing-button`                                                           | #8908  |
| `suggested`                 | `field-suggested`, `suggested-badge`, `suggest-again-button`, `keep-button`, `clear-button` | #8908  |
| `failed`                    | `field-failed`, `failed-message`                                                            | #8908  |
| `used-up`                   | `field-used-up`, `used-up-button`, `used-up-message`                                        | #8908  |
| `off`                       | `field-off`                                                                                 | #8908  |
| `seo-card`                  | `seo-to-review`, `seo-footer`, `seo-footer-action`, `seo-footer-count`                      | #8908  |
| `introduction`              | `introduction-field`, `introduction-suggest`                                                | #8908  |
| `summary`                   | `summary-count`                                                                             | #8908  |
| `organise`                  | `suggested-topic`, `suggested-tags`, `suggested-tag-chip`                                   | #8909  |
| `no-tag-fits`               | `no-tag-fits`                                                                               | #8909  |

### AiPublish

| Cell (`data-parity-anchor`) | Element (`data-parity`)                                         | Ticket                   |
| --------------------------- | --------------------------------------------------------------- | ------------------------ |
| `setting-card`              | `mode-automatic`, `mode-on-request`, `mode-off`, `assist-count` | #8907                    |
| `publish-dialog`            | `fill-list`, `fill-checkbox`, `fill-cost`                       | #8911                    |
| `review`                    | `review-notice`, `review-button`, `keep-all-button`             | #8911                    |
| `image-block`               | `image-alt-empty`, `image-alt-suggested`                        | #8910                    |
| `media-alt`                 | `media-alt-rest`, `media-alt-suggested`                         | follow-up, not yet filed |

The `review` cell also draws the SEO card with marked fields; those fields are #8908's and carry no name here.

### AiPhone

| Element (`data-parity`)                                                                   | Ticket |
| ----------------------------------------------------------------------------------------- | ------ |
| `phone-field-suggested`, `phone-keep-button`, `phone-clear-button`, `phone-suggest-again` | #8908  |
| `phone-field-rest`, `phone-suggest-button`                                                | #8908  |
| `phone-field-writing`, `phone-writing-button`                                             | #8908  |
| `phone-count`                                                                             | #8908  |

### AiMark

| Cell (`data-parity-anchor`) | Element (`data-parity`)                               | Ticket |
| --------------------------- | ----------------------------------------------------- | ------ |
| `tones`                     | `mark-text`, `mark-brand`, `mark-on-dark`             | #8906  |
| `sizes`                     | `mark-14`, `mark-16`, `mark-20`, `mark-24`, `mark-48` | #8906  |
| `spinner`                   | `spinner-14`, `spinner-18`, `spinner-24`              | #8906  |

The board's other cells (where the mark comes from, the mark in use, the loop frame by frame, which spinner where) explain the design and name nothing to build.

## What no board draws

- **The Posts list row's "To review" mark** (#8911) reuses the list's existing status badge; it has no board.
- **A post that published with some fields not filled** (#8911) says which were not filled; the wording is the ticket's.
- **The tickets with no screen**: #8903 (the vocabulary), #8904 (the allowance and the stored mode) and #8905 (writing a suggestion) build nothing a board draws.
