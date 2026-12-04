import type { Page } from '@playwright/test';
import { HTTP_METHOD } from '@shinefold/config/constants';

export const nextPostResponse = (page: Page) =>
  page.waitForResponse(
    (response) => response.request().method() === HTTP_METHOD.POST,
  );
