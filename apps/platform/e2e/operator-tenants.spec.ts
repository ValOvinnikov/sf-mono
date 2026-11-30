import { KEY } from '@platform/constants/keyboard';
import { expect } from '@playwright/test';

import { messages } from './helpers/messages';
import { qaFreeOwner, qaOperatorSessionToken } from './helpers/qa-env';
import { HOME_PATH, test } from './helpers/test';

test('an operator finds a QA tenant in the tenants list', async ({
  page,
  signIn,
}) => {
  const { domain } = qaFreeOwner();
  await signIn(qaOperatorSessionToken());

  await page.goto(HOME_PATH);
  await expect(
    page.getByRole('heading', { level: 1, name: messages.tenantsView.title }),
  ).toBeVisible();
  const search = page.getByRole('searchbox', {
    name: messages.tenantsSearch.label,
  });
  await search.fill(domain);
  await search.press(KEY.ENTER);

  await expect(page.getByRole('row').filter({ hasText: domain })).toBeVisible();
});
