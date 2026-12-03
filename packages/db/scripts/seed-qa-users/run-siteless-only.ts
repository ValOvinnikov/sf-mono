import { SEED_QA_USERS_TOOL } from './qa-users';
import { resetSitelessQaSession } from './reset-siteless-qa-user';

export const SITELESS_ONLY_FLAG = '--siteless-only';

export async function runSitelessOnly(argv: string[]): Promise<boolean> {
  if (!argv.includes(SITELESS_ONLY_FLAG)) {
    return false;
  }

  if (argv.some((arg) => arg !== SITELESS_ONLY_FLAG)) {
    throw new Error(
      `${SEED_QA_USERS_TOOL}: ${SITELESS_ONLY_FLAG} takes no other argument; nothing was written.`,
    );
  }

  console.table([await resetSitelessQaSession()]);
  return true;
}
