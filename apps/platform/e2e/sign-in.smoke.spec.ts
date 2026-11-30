import { adminRoutes } from '@platform/utils/routes/routes';

import { expectPageRenders } from './helpers/expect-page-renders';
import { messages } from './helpers/messages';
import { test } from './helpers/test';

test('the sign-in page renders with no console errors', async ({ page }) => {
  await expectPageRenders(
    page,
    adminRoutes.signIn(),
    messages.signInPage.heading,
  );
});
