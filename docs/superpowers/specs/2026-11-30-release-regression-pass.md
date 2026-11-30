# Release regression pass

One pass over everything delivered so far, on dev, before the first
production release. It replaces re-running the closed manual-test issues one
by one. The way it is run is in
`docs/superpowers/specs/2026-11-30-manual-test-workflow-design.md`.

## Why a pass, and when

- 168 manual-test issues are closed (5 as not planned), 79 of them before
  2026-11-15. Each passed at the commit of its day; about a thousand PRs a
  month have merged since.
- Each was tested alone. Nobody has walked the product with all of it in
  place.
- The dev reset (#8276) squashes the migrations and re-provisions every
  tenant. Production is stood up from the same baseline, so the pass runs
  after the reset, at the commit to be released.

## Groups

The closed issues grouped by area, from their titles and parent epics; the
bodies were not re-read. Each issue sits in one group.

### Run in full, end to end

A failure here costs money, data or trust.

| Group                                | What the pass walks                                                                                                            | Closed issues it stands in for                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| A. Sign-up, onboarding, provisioning | Sign up, the wizard, address check, each site template, provisioning to a ready Studio, owner-email change                     | #4947 #4963 #4964 #7155 #6197 #6207 #6217 #6285 #6334 #5933 #4975 #6181 #6182 #6159 #6185                               |
| B. Sign-in and accounts              | Platform and site sign-in kept apart, Google and GitHub, a site's own sign-in apps, send limit, blocklist, Reader accounts     | #4986 #4985 #6768 #6774 #5934 #6663 #5953 #5631 #6189 #5063 #6778 #5771                                                 |
| C. Billing and plans                 | Trial, Checkout, every subscription state, failed payment and downgrade, pricing page, plan gating in the Studio and on Look   | #6883 #7371 #6884 #7469 #8010 #7502 #5051 #5054 #5057 #5059 #5061 #5065 #6557 #6579 #6582 #7148 #6785 #6798 #6851 #5203 |
| D. Tenant lifecycle and operations   | Suspend, abandon and deprovision, the Team page, admin invites, tenants list, Activity, Usage, Leads, Help form, Releases page | #5647 #6588 #6234 #6218 #6312 #7837 #8080 #6863 #7869 #7170 #5285 #5287 #5288 #8073 #7696 #7185 #5762 #7804             |
| E. Domains, caching and preview      | Connect and remove a custom domain, per-tenant purge, scheduled posts, logo refresh, saves after a deploy, draft preview       | #6177 #6610 #5931 #5932 #7456 #7590 #5773 #7276 #7183                                                                   |
| F. Email, newsletter and data        | A published post emailed to subscribers, sign-up limits, per-reader signup, encrypted personal data, contact form, analytics   | #7166 #5102 #6172 #5772 #6179 #5372 #7153                                                                               |
| G. Legal and cookies                 | Privacy and legal sections, the cookie statement per language, how readers reopen cookie settings                              | #5101 #6533 #6534 #6747                                                                                                 |

### One screenshot pass

Shared components and tokens carry these, so one render per case replaces the
per-issue steps. The owner reviews one sheet per group.

| Group                           | What the sheet shows                                                                                               | Closed issues it stands in for                                                                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| H. Look page and theming        | Each preset, and one changed value per Look setting reaching the site: header, footer, buttons, cards, colour mode | #5081 #5082 #5083 #5468 #5469 #6063 #6071 #6081 #6090 #6401 #6581 #6970 #6976 #6979 #7012 #7641 #7997 #8002 #8042 #5026 #5027 #5002 #6765                         |
| I. Modules and content          | Every module once on its fixture page, with its Appearance overrides, at three viewports in light and dark         | #6982 #6985 #6987 #6989 #6991 #6993 #6996 #6998 #7000 #8022 #8027 #8031 #8047 #8035 #8059 #7732 #5204 #5917 #5307 #5826 #5458 #5370 #5376 #5334 #5105 #5103 #5104 |
| J. Typography, colour and focus | Text roles, link underlines, focus rings and field boundaries on every band                                        | #5000 #5001 #5003 #5004 #5005 #5006 #5015 #5130 #5245 #5295 #5043 #5044 #5045 #5046 #6954 #6167 #5309 #5315 #5780                                                 |
| K. Platform look                | The admin shell, owner dashboard, Voice page, error and dead-end pages, in light and dark, desktop and phone       | #6380 #6353 #6368 #6369 #6423 #6193 #6237 #6264 #6720 #6823 #7312 #7313 #6402                                                                                     |

### One check

| Group            | What the pass checks                               | Closed issue |
| ---------------- | -------------------------------------------------- | ------------ |
| L. Observability | Worker, web and platform error lines reach Grafana | #5950        |

## Not re-run

- Styling variants a story already shows, beyond the one render in H–K.
- Sanity default behaviour and anything a type or unit test guarantees.
- Windows forced-colours focus (#5130) unless the focus styles changed since
  it passed.

## Open manual-test issues

The 27 open issues are not part of this pass. Each runs as its own issue once
its implementation is on dev, and the release waits for the ones in the R1
milestone.

## Needs from the owner

- Real inboxes for the sign-in, invite, plan and newsletter emails (A, B, C,
  F).
- Stripe sandbox Checkout and test clocks (C).
- DNS for the test custom domain (E).
- The screenshot sheets for H–K.
