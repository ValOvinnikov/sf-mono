import { resetSitelessQaSession } from './reset-siteless-qa-user';
import { runSitelessOnly } from './run-siteless-only';

vi.mock('./reset-siteless-qa-user');

const MOCK_SITELESS_ONLY_FLAG = '--siteless-only';
const MOCK_TENANT_FLAG = '--tenant=a.test';

describe(runSitelessOnly, () => {
  it('leaves every other mode to run when the flag is absent', async () => {
    expect(await runSitelessOnly([MOCK_TENANT_FLAG])).toBe(false);

    expect(resetSitelessQaSession).not.toHaveBeenCalled();
  });

  it('resets the siteless user alone when the flag is present', async () => {
    vi.spyOn(console, 'table').mockImplementation(() => undefined);

    expect(await runSitelessOnly([MOCK_SITELESS_ONLY_FLAG])).toBe(true);

    expect(resetSitelessQaSession).toHaveBeenCalledOnce();
  });

  it.each([
    MOCK_TENANT_FLAG,
    '--postgres-tenant=a.test',
    '--fill-ceiling=a.test',
    '--remove-ceiling-fill=a.test',
  ])(
    'refuses to combine the flag with %s and resets nothing',
    async (otherFlag) => {
      await expect(
        runSitelessOnly([MOCK_SITELESS_ONLY_FLAG, otherFlag]),
      ).rejects.toThrow('nothing was written');

      expect(resetSitelessQaSession).not.toHaveBeenCalled();
    },
  );
});
