# Own CMS: provisioning design

The design behind epic #8342, "a new site is ready the moment sign-up finishes". The plan it belongs to is `docs/superpowers/plans/2026-12-01-own-cms-epics.md`; the store it writes to is `docs/superpowers/specs/2026-12-01-own-cms-content-store-design.md`.

## Two sources side by side

Every tenant has a content source, `SANITY` or `POSTGRES` (`tenants.content_source`, default `SANITY`). Until the cutover epic deletes Sanity, both are live, and every piece of provisioning, onboarding, the dashboard and Team decides by the tenant's source. A `SANITY` tenant behaves exactly as it does today. Nothing in this design removes a Sanity code path; the removals are listed at the end and belong to the cutover epic.

One predicate in `@shinefold/db` answers "this tenant's content is in Postgres", so the worker and the platform decide the same way.

## How a tenant gets its source

Production never sets either mechanism, so every production tenant stays on `SANITY`.

| Mechanism                                                    | Who uses it                                        | Effect                                                                                                                                                                                                                 |
| ------------------------------------------------------------ | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `db:set-content-source --tenant-id=<uuid> --source=POSTGRES` | A developer, against the development database only | Moves one existing tenant. Used for the QA tenants, which the QA fixture seed then fills in Postgres. A tenant moved after it was provisioned has no starter content in Postgres until it is seeded or re-provisioned. |
| `NEW_TENANT_CONTENT_SOURCE` on `apps/platform`               | Set by hand on a chosen environment                | Sign-up and the add-tenant wizard create every new tenant on that source. Unset means `SANITY`.                                                                                                                        |

The tool refuses any database whose host is not the development database's, with the check `seed-qa-users` already makes. The environment variable is set on platform-dev only once a Postgres site can be edited, so that dev sign-ups stay usable for everything else meanwhile; until then only the QA tenants and tenants moved by hand run on Postgres.

## Provisioning steps per source

The step keys are the existing ones. A Postgres tenant reports three of them; the other three are neither run nor reported.

| Step key         | `SANITY` | `POSTGRES` |
| ---------------- | -------- | ---------- |
| `SANITY_PROJECT` | 1        | —          |
| `SEED_CONTENT`   | 2        | 2          |
| `PERSIST_TOKEN`  | 3        | —          |
| `MAP_DOMAIN`     | 4        | 1          |
| `CREATE_WEBHOOK` | 5        | —          |
| `VERIFY_CONTENT` | 6        | 3          |

`PROVISIONING_STEPS_BY_CONTENT_SOURCE` in `@shinefold/db`'s constants holds both lists. Everything that folds over steps reads the tenant's list: the derived provisioning state and field locks in `@shinefold/db`, and the setup card, banner, status page and add-tenant wizard in the platform. A run settles READY when `VERIFY_CONTENT` is done and FAILED when any reported step fails, for both sources. A run that cannot start is recorded failed at the first step of the tenant's list.

## The units for each source

The workflow keeps its shape (`beginRun`, the four units, `finishRun`), so the break-glass CLI, the retry and reactivation guards and the queued-run state are unchanged.

| Unit                                        | `SANITY`                                                                                                                                                                                                                                        | `POSTGRES`                                                                                                                                |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `ensureInfrastructure`                      | Reactivates an archived tenant; creates or unarchives the project, mints the management token, creates the dataset and CORS entry and invites the owner (`SANITY_PROJECT`); mints the read token; creates or moves the webhook; maps the domain | Reactivates an archived tenant; maps the domain (`MAP_DOMAIN`)                                                                            |
| `inviteOwner`                               | Records the invite, sending one if none exists                                                                                                                                                                                                  | Does nothing                                                                                                                              |
| `applySiteTemplate`                         | Seeds the dataset with a temporary write token, applies the growth layer, inserts the site-config preset, records the template version                                                                                                          | Seeds Postgres with create-if-missing, applies the growth layer to Postgres, inserts the site-config preset, records the template version |
| `verifyTenant`                              | Reads the dataset with the read token; checks the webhook and the domain                                                                                                                                                                        | Reads Postgres; checks the domain                                                                                                         |
| `startOwnerAccess` (after a successful run) | Starts the owner-access run                                                                                                                                                                                                                     | Not called                                                                                                                                |

## Verification on Postgres

The verify step reads the tenant's published documents through `@shinefold/db` and checks, in plain code, what the GROQ checks assert today:

- `settings_site`, `settings_navigation` and `settings_footer` exist;
- every navigation item's `link` reference names a published document;
- `page_home` exists with a non-empty `headingBlock.heading` and `seo.metaTitle`, and the title is within the length limit;
- the tenant's primary domain is on the shared web project.

There is no read token, no grant-propagation retry (a Postgres read is consistent with the write before it) and no webhook check, since publishing invalidates the site directly.

## Growth layer, cookie statements and sample content

The starter seed writes every starter document as a published copy and stays idempotent on the tenant's own `settings_site`. It does not apply the growth layer for a Postgres tenant; the growth layer is its own write.

| Write                                         | `POSTGRES` behaviour                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Growth layer (at provisioning and on upgrade) | Reads the home template and the migration ledger. If the ledger records the layer, stops. Otherwise records the two placeholder images as asset rows pointing at the static files the site serves, using the same builder as the QA seed; creates the layer's documents if missing; replaces the home template's published copy with the added sections only at the revision it read; records the layer in the ledger, creating the ledger document if missing; raises the content version. |
| Cookie statements                             | Creates each missing statement as a published copy and raises the content version when it created one.                                                                                                                                                                                                                                                                                                                                                                                      |
| Sample-content removal                        | Not supported on Postgres in this epic. The worker route keeps answering `NOT_PROVISIONED` and the platform shows no sample-content card for a Postgres tenant. Removal on Postgres needs the reference lookups and delete semantics of the editor epics and arrives with the rules epic.                                                                                                                                                                                                   |

Without transactions the growth-layer writes are separate statements. Each is idempotent and the ledger entry is written last, so a retried apply finishes what a failed one began. A revision conflict on the home template fails the attempt, and the retry reads the template again.

Every write that changes published content raises `content_version`, so a site that keeps a loaded copy notices it.

## Post reads

The scheduled-post and newsletter runs read one post's published copy by id, and the cover image address from its asset row. A Postgres tenant has no Sanity credentials, which those runs read today as "no post"; they read Postgres instead. What starts those runs for a Postgres tenant is publishing, which the read-path epic wires.

## Owner and member access

For a Postgres tenant, access to its content is the platform membership alone: an OWNER or EDITOR membership is the whole grant, and nothing is sent to Sanity.

- No owner invite, owner-access run, owner emails (heads-up, nudge, site ready) or `OWNER_ELEVATION` step.
- No member-access run. The hourly sweep's lists leave Postgres tenants and their editors out, so no check runs and no `OWNER_ACCESS_CHECK_FAILED` finding opens.
- The owner-email change on a Postgres tenant re-sends the platform invite only; the worker re-invite already depends on a Sanity project.

## Deprovisioning and reactivation

Deprovisioning needs no change. Its Sanity steps already skip a tenant without a project: the token revoke, the project archive and the Sanity Manage email each return early. A Postgres tenant's documents stay with the archived row, as a Sanity tenant's archived project does, and go with it when the tenant is deleted. Reactivation re-runs the Postgres sequence; seeding finds `settings_site` and writes nothing, so the restored site keeps its content.

## The platform before the editor exists

A Postgres tenant has no Studio and, until the editor foundation epic, no editor. The smallest honest dashboard shows nothing it cannot do:

| Surface                                     | `POSTGRES`                                                                                                                          |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Owner and operator sidebar                  | No Content section                                                                                                                  |
| `/dashboard/studio`, `/tenants/{id}/studio` | 404, as a page closed by plan does                                                                                                  |
| Get started card                            | Pick a look and Set your voice only, counted out of two. The posts epic adds Write your first post back, linking to the post editor |
| Sample-content card                         | Not shown                                                                                                                           |
| Subscribers page                            | No link into the Studio                                                                                                             |
| Setup card, banner, status page             | Three steps                                                                                                                         |
| Operator content workspace card             | Names the content source; no Sanity rows                                                                                            |
| Custom domain                               | Connects once the tenant is READY                                                                                                   |
| Onboarding Review                           | No sentence about an email from Sanity while new sites start on Postgres                                                            |

None of this adds copy beyond the content-source label on the operator card. Copy that describes Sanity stays in the catalogues for Sanity tenants and is removed at cutover.

## Team without Studio access

On a Postgres tenant the Team page lists people, roles and join dates with no Studio access column, state, Check now or Resend invite. Removing an editor deletes the membership and sends nothing to the worker. Invite, Remove, Cancel invite, seats and locks are unchanged, and a locked member has no Studio role to revoke.

## Removals deferred to cutover

Every item is still used by Sanity tenants while both sources are live, so each is removed by the cutover epic, not this one.

| Removal                                                                        | Why it cannot go before cutover                               |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Project creation, unarchive and the management token (`SANITY_PROJECT`)        | Every Sanity tenant's provisioning and reactivation           |
| Read and write token minting (`PERSIST_TOKEN`, the temporary write token)      | Sanity seeding, the site's reads, the worker's content writes |
| The revalidate webhook step, its sync and secret-rotation CLIs                 | How a Sanity tenant's publish reaches the site                |
| Owner-access run, member-access run, the hourly sweep and the owner emails     | How a Sanity tenant's owner and editors get into the Studio   |
| `packages/db/src/utils/sanity-management-client/`                              | Used by all of the above and by deprovisioning                |
| `recheck-tenant-owners`, `validate-tenant-documents`, `migrate-tenant-content` | Sanity-only tools that still apply to Sanity tenants          |
| Sanity columns on `tenants` and `memberships`                                  | Hold every Sanity tenant's state                              |
| Sanity env vars and secrets                                                    | Read by the paths above                                       |
| Sanity copy in the platform's catalogues                                       | Shown to Sanity tenants                                       |
| The content-source switch itself                                               | Meaningful only while two sources exist                       |
