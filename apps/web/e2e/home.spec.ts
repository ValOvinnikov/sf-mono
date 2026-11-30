import { test } from '@playwright/test';
import { routes } from '@shinefold/config/routes';

import { expectPageRenders } from './helpers/expect-page-renders';

test.describe('home page', () => {
  test('renders with a 200 response and no console errors', async ({
    page,
  }) => {
    await expectPageRenders(page, routes.home());
  });
});
