import { DEPROVISION_TIMEOUT_MS, deleteSiteAsOperator } from './delete-site';
import type { TQaSite } from './onboarding';
import { resetSitelessQaUser } from './reset-siteless-qa-user';
import { requireBaseUrl, test as base } from './test';

type TSignUpFixtures = {
  signUpSite: TQaSite;
};

// Setup may deprovision a site an earlier run left behind; teardown deprovisions this run's.
const SIGN_UP_SITE_TIMEOUT_MS = DEPROVISION_TIMEOUT_MS + 2 * 60_000;

export const test = base.extend<TSignUpFixtures>({
  signUpSite: [
    async ({ browser, baseURL, signIn }, provide) => {
      const url = requireBaseUrl(baseURL);
      const runId = Date.now();
      const site = { name: `QA sign-up ${runId}`, slug: `qa-signup-${runId}` };
      await signIn(await resetSitelessQaUser());
      await provide(site);
      await deleteSiteAsOperator(browser, url, site.name);
    },
    { timeout: SIGN_UP_SITE_TIMEOUT_MS },
  ],
});
