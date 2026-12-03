import {
  FILL_FLAG,
  POSTGRES_TENANT_FLAG,
  REMOVE_FILL_FLAG,
  SITELESS_ONLY_FLAG,
  TENANT_FLAG,
} from './flags';
import { resetSitelessQaSession } from './reset-siteless-qa-user';
import { runSitelessOnly } from './run-siteless-only';

vi.mock('./reset-siteless-qa-user');

const MOCK_DOMAIN = 'a.test';

describe(runSitelessOnly, () => {
  it('leaves every other mode to run when the flag is absent', async () => {
    expect(await runSitelessOnly([`${TENANT_FLAG}${MOCK_DOMAIN}`])).toBe(false);

    expect(resetSitelessQaSession).not.toHaveBeenCalled();
  });

  it('resets the siteless user alone when the flag is present', async () => {
    vi.spyOn(console, 'table').mockImplementation(() => undefined);

    expect(await runSitelessOnly([SITELESS_ONLY_FLAG])).toBe(true);

    expect(resetSitelessQaSession).toHaveBeenCalledOnce();
  });

  it.each(
    [TENANT_FLAG, POSTGRES_TENANT_FLAG, FILL_FLAG, REMOVE_FILL_FLAG].map(
      (flag) => `${flag}${MOCK_DOMAIN}`,
    ),
  )(
    'refuses to combine the flag with %s and resets nothing',
    async (otherFlag) => {
      await expect(
        runSitelessOnly([SITELESS_ONLY_FLAG, otherFlag]),
      ).rejects.toThrow('nothing was written');

      expect(resetSitelessQaSession).not.toHaveBeenCalled();
    },
  );
});
