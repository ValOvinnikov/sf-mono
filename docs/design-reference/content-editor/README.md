# Content editor boards

Static exports of the 22 boards on the content editor canvas,
https://claude.ai/artifact/QrRXRvABaRUqUpwTa9psGM. The canvas is where a design
is agreed; these files are what a session and a script read. Each opens from
the repo in a browser with no network: styles and the Inter font are inline,
and nothing loads the canvas runtime. Open a board at its width to see what the
canvas shows; a 1280 px board is a fluid page and also reflows narrower.

| Board                                 | Screen                                                                   | Width  | Built by                                    |
| ------------------------------------- | ------------------------------------------------------------------------ | ------ | ------------------------------------------- |
| [Main](Main.html)                     | The Posts list                                                           | 1280px | [#8390], [#8394], [#8395]                   |
| [Modules](Modules.html)               | The Modules library                                                      | 1280px | [#8393], [#8395]                            |
| [Media](Media.html)                   | Media: the image grid, focal point and detail panel                      | 1280px | [#8392], [#8395]                            |
| [More](More.html)                     | The More page and the lists behind it                                    | 1280px | [#8390]                                     |
| [PageEditor](PageEditor.html)         | The page editor: Hero and sections, a module open in place, the preview  | 1280px | [#8390], [#8393], [#8395], [#9033]          |
| [LandingEditor](LandingEditor.html)   | The page editor on an added page, with its parent and address            | 1280px | [#9033]                                     |
| [PostEditor](PostEditor.html)         | The post editor                                                          | 1280px | [#8390], [#8391], [#8392], [#8394], [#8395] |
| [ModulePicker](ModulePicker.html)     | Add section: module glyphs, the picker and the publish dialogs           | 1280px | [#8390], [#8393], [#8396]                   |
| [PagePhone](PagePhone.html)           | The page editor on a phone                                               | 390px  | [#8390], [#8393], [#8394], [#9033]          |
| [Pages](Pages.html)                   | The Pages list: kind cards, find, filter, sort and paging                | 1280px | [#8393], [#8395], [#9014]                   |
| [Templates](Templates.html)           | The Templates list                                                       | 1280px | [#8993]                                     |
| [TemplateEditor](TemplateEditor.html) | The template editor                                                      | 1280px | [#8393], [#8396]                            |
| [TemplateFlows](TemplateFlows.html)   | New template, the refused delete and a page's template field             | 1280px | [#8993], [#9033]                            |
| [SiteParts](SiteParts.html)           | Navigation, Redirects, Trash, the delete dialogs and locked fields       | 1280px | [#8390], [#8392], [#8393], [#8396]          |
| [ArticleDialogs](ArticleDialogs.html) | The article editor's link dialog, insert menu and table                  | 1280px | [#8391], [#8392]                            |
| [SectionNav](SectionNav.html)         | A guide in New page, in the Pages tree and in the page editor            | 1280px | [#8393]                                     |
| [SectionBuilder](SectionBuilder.html) | A page in a guide: the pages panel beside the page editor                | 1280px | [#8393], [#8999]                            |
| [PageGlyphs](PageGlyphs.html)         | Page and module icons: one drawing per kind of page, and where they show | 1280px | [#8393]                                     |
| [AiField](AiField.html)               | AI assistance: a post field state by state, the SEO card, topic and tags | 1280px | [#8908], [#8909]                            |
| [AiPublish](AiPublish.html)           | AI assistance: the setting, the publish dialog, the review and alt text  | 1280px | [#8907], [#8910], [#8911]                   |
| [AiPhone](AiPhone.html)               | AI assistance: a post field on a phone                                   | 390px  | [#8908]                                     |
| [AiMark](AiMark.html)                 | The AI mark and the AI spinner                                           | 1280px | [#8906]                                     |

"Built by" names the epic; its sub-issues are the tickets, and the epic's
design page under `docs/superpowers/specs/2026-12-01-own-cms-*-design.md` says
which part of a board each one builds.

The four AI boards are the exception: "Built by" names the tickets of epic
[#8901] themselves, and
`docs/superpowers/specs/2026-12-04-ai-assistance-design.md` maps every named
element to one of them. The three 1280px ones are sheets of states, not whole screens: each named state sits in its own cell, marked `data-parity-anchor`.

## Keeping them current

A board changed on the canvas is re-exported in the pull request that changes
the tickets it affects, so the file here never lags the tickets built from it.
To re-export one:

1. Read `project/<Board>.dc.html` from the canvas.
2. Drop the `./support.js` script, the `text/x-dc` script and the `<x-dc>`
   wrapper, and move the `<helmet>` style into `<head>`.
3. Replace the Google Fonts link with the `@font-face` rule at the top of the
   style in any board here, and point links to `<Board>.dc.html` at
   `<Board>.html`.
4. Save it as `<Board>.html`, run `pnpm exec prettier --write` on it (CI
   checks formatting), and update its row above.

[#8390]: https://github.com/ValOvinnikov/sf-mono/issues/8390
[#8391]: https://github.com/ValOvinnikov/sf-mono/issues/8391
[#8392]: https://github.com/ValOvinnikov/sf-mono/issues/8392
[#8393]: https://github.com/ValOvinnikov/sf-mono/issues/8393
[#8394]: https://github.com/ValOvinnikov/sf-mono/issues/8394
[#8395]: https://github.com/ValOvinnikov/sf-mono/issues/8395
[#8396]: https://github.com/ValOvinnikov/sf-mono/issues/8396
[#8901]: https://github.com/ValOvinnikov/sf-mono/issues/8901
[#8906]: https://github.com/ValOvinnikov/sf-mono/issues/8906
[#8907]: https://github.com/ValOvinnikov/sf-mono/issues/8907
[#8908]: https://github.com/ValOvinnikov/sf-mono/issues/8908
[#8909]: https://github.com/ValOvinnikov/sf-mono/issues/8909
[#8910]: https://github.com/ValOvinnikov/sf-mono/issues/8910
[#8911]: https://github.com/ValOvinnikov/sf-mono/issues/8911
[#8993]: https://github.com/ValOvinnikov/sf-mono/issues/8993
[#8999]: https://github.com/ValOvinnikov/sf-mono/issues/8999
[#9014]: https://github.com/ValOvinnikov/sf-mono/issues/9014
[#9033]: https://github.com/ValOvinnikov/sf-mono/issues/9033
