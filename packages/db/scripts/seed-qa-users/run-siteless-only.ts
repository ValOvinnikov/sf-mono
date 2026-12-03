import { resetSitelessQaSession } from './reset-siteless-qa-user';

const SITELESS_ONLY_FLAG = '--siteless-only';

export async function runSitelessOnly(argv: string[]): Promise<boolean> {
  if (!argv.includes(SITELESS_ONLY_FLAG)) {
    return false;
  }

  console.table([await resetSitelessQaSession()]);
  return true;
}
