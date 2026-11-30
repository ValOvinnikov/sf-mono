import { test as base, expect, type Page } from '@playwright/test';
import { buildAppCookies } from '@shinefold/auth/sessions/app-cookies';
import { AUTH_APP } from '@shinefold/config/constants';

import { messages } from './messages';
import type { TQaOwner } from './qa-env';

const SECURE_PROTOCOL = 'https:';
export const HOME_PATH = '/';

const { pageMetadata: PAGE_METADATA, ownerHomePage: OWNER_HOME } = messages;

type TQaFixtures = {
  signIn: (sessionToken: string) => Promise<void>;
  openOwnerDashboard: (owner: TQaOwner) => Promise<void>;
};

// An owner of several tenants is sent from the home page to the picker; one with a single tenant goes straight to the dashboard.
const chooseTenant = async (page: Page, domain: string) => {
  await page.goto(HOME_PATH);
  if ((await page.title()).startsWith(PAGE_METADATA.selectTenant)) {
    await page.getByRole('link').filter({ hasText: domain }).click();
  }
  await expect(page.getByText(OWNER_HOME.description)).toBeVisible();
};

export const test = base.extend<TQaFixtures>({
  signIn: async ({ context, baseURL }, provide) => {
    if (!baseURL) {
      throw new Error('PLATFORM_E2E_URL is not set.');
    }
    const isSecure = new URL(baseURL).protocol === SECURE_PROTOCOL;
    const { name } = buildAppCookies(AUTH_APP.PLATFORM, isSecure).sessionToken;

    await provide(async (value) => {
      await context.addCookies([
        { name, value, url: baseURL, secure: isSecure, httpOnly: true },
      ]);
    });
  },
  openOwnerDashboard: async ({ page, signIn }, provide) => {
    await provide(async ({ domain, sessionToken }) => {
      await signIn(sessionToken);
      await chooseTenant(page, domain);
    });
  },
});

export const openSidebarPage = async (page: Page, label: string) => {
  await page
    .getByRole('complementary', { name: messages.sidebar.ariaLabel })
    .getByRole('link', { name: label, exact: true })
    .click();
};
