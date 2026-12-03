import { CONTENT_CEILING } from '@shinefold/config/constants';

import { parseFlagValue } from '../lib/cli-flags';

import {
  fillToContentCeiling,
  removeContentCeilingFill,
} from './content-ceiling-fill';
import { SEED_QA_USERS_TOOL as TOOL } from './qa-users';
import { resolveQaTenantOnPostgres } from './resolve-qa-tenant';

const FILL_FLAG = '--fill-ceiling=';
const REMOVE_FILL_FLAG = '--remove-ceiling-fill=';

// Fills or empties one site instead of seeding sessions, so the QA users' tokens stay valid.
export async function runContentCeilingFill(argv: string[]): Promise<boolean> {
  const fillDomain = parseFlagValue(argv, FILL_FLAG);
  const removeDomain = parseFlagValue(argv, REMOVE_FILL_FLAG);
  if (fillDomain && removeDomain) {
    throw new Error(
      `${TOOL}: pass ${FILL_FLAG} or ${REMOVE_FILL_FLAG}, not both; nothing was written.`,
    );
  }

  if (fillDomain) {
    const qaTenant = await resolveQaTenantOnPostgres(fillDomain);
    const added = await fillToContentCeiling(qaTenant);
    console.warn(
      `${TOOL}: added ${added} draft pages and posts to ${fillDomain}, which now holds the content ceiling of ${CONTENT_CEILING}.`,
    );
    return true;
  }

  if (removeDomain) {
    const { tenant } = await resolveQaTenantOnPostgres(removeDomain);
    const removed = await removeContentCeilingFill(tenant.id);
    console.warn(
      `${TOOL}: removed ${removed} filled pages and posts from ${removeDomain}.`,
    );
    return true;
  }

  return false;
}
