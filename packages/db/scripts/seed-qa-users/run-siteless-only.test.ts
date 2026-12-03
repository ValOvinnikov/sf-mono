import { resetSitelessQaSession } from './reset-siteless-qa-user';
import { runSitelessOnly } from './run-siteless-only';

vi.mock('./reset-siteless-qa-user');

describe(runSitelessOnly, () => {
  it('leaves every other mode to run when the flag is absent', async () => {
    expect(await runSitelessOnly(['--tenant=a.test'])).toBe(false);

    expect(resetSitelessQaSession).not.toHaveBeenCalled();
  });

  it('resets the siteless user alone when the flag is present', async () => {
    vi.spyOn(console, 'table').mockImplementation(() => undefined);

    expect(await runSitelessOnly(['--siteless-only'])).toBe(true);

    expect(resetSitelessQaSession).toHaveBeenCalledOnce();
  });
});
