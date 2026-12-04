import { expect, type Page } from '@playwright/test';

import { messages } from './helpers/messages';
import { expectSiteToShow } from './helpers/public-site';
import { qaScratchOwner, qaSiteUrl } from './helpers/qa-env';
import { saveSettings } from './helpers/settings-form';
import { openSidebarPage, test } from './helpers/test';

const NEWSLETTER_MODULE_TEST_ID = /^newsletter-module-/;

const newsletterSignup = (site: Page) =>
  site.getByTestId(NEWSLETTER_MODULE_TEST_ID);

test('the newsletter signup leaves the site while Newsletter is off and returns when it is on', async ({
  page,
  context,
  openOwnerDashboard,
}) => {
  const owner = qaScratchOwner();
  const homeUrl = qaSiteUrl(owner.domain);
  await openOwnerDashboard(owner);
  await openSidebarPage(page, messages.navSections.features);
  const newsletterSwitch = page.getByRole('switch', {
    name: messages.featuresSettings.toggleLabel.NEWSLETTER,
    exact: true,
  });
  await expect(newsletterSwitch).toBeChecked();
  await expectSiteToShow(context, homeUrl, (site) =>
    expect(newsletterSignup(site)).toBeVisible(),
  );

  try {
    await newsletterSwitch.click();
    await saveSettings(page);
    await expectSiteToShow(context, homeUrl, (site) =>
      expect(newsletterSignup(site)).toHaveCount(0),
    );

    await newsletterSwitch.click();
    await saveSettings(page);
    await expectSiteToShow(context, homeUrl, (site) =>
      expect(newsletterSignup(site)).toBeVisible(),
    );
  } finally {
    await page.reload();
    if (!(await newsletterSwitch.isChecked())) {
      await newsletterSwitch.click();
      await saveSettings(page);
    }
  }
});
