import { E2E_ENV } from '@platform/constants/e2e-env';
import {
  test as base,
  expect,
  type BrowserContext,
  type Page,
} from '@playwright/test';
import { buildAppCookies } from '@shinefold/auth/sessions/app-cookies';
import type { TMaybeUndefined } from '@shinefold/config';
import {
  AUTH_APP,
  REQUEST_HEADER,
  VERCEL_BYPASS_COOKIE,
} from '@shinefold/config/constants';

import { messages } from './messages';
import type { TQaOwner } from './qa-env';

const SECURE_PROTOCOL = 'https:';
export const HOME_PATH = '/';

const { pageMetadata: PAGE_METADATA, ownerHomePage: OWNER_HOME } = messages;

export type TQaFixtures = {
  passVercelProtection: void;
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

export const requireBaseUrl = (baseURL: TMaybeUndefined<string>) => {
  if (!baseURL) {
    throw new Error('PLATFORM_E2E_URL is not set.');
  }
  return baseURL;
};

// Vercel answers the header with a bypass cookie, so later requests need no header and third-party fetches never carry one.
export const passVercelProtection = async (
  context: BrowserContext,
  baseURL: TMaybeUndefined<string>,
) => {
  const secret = process.env[E2E_ENV.VERCEL_AUTOMATION_BYPASS_SECRET];
  if (secret && baseURL) {
    await context.request.get(baseURL, {
      headers: {
        [REQUEST_HEADER.VERCEL_PROTECTION_BYPASS]: secret,
        [REQUEST_HEADER.VERCEL_SET_BYPASS_COOKIE]:
          VERCEL_BYPASS_COOKIE.SAME_SITE_LAX,
      },
    });
  }
};

export const addSessionCookie = async (
  context: BrowserContext,
  baseURL: string,
  sessionToken: string,
) => {
  const isSecure = new URL(baseURL).protocol === SECURE_PROTOCOL;
  const { name } = buildAppCookies(AUTH_APP.PLATFORM, isSecure).sessionToken;
  await context.addCookies([
    {
      name,
      value: sessionToken,
      url: baseURL,
      secure: isSecure,
      httpOnly: true,
    },
  ]);
};

export const test = base.extend<TQaFixtures>({
  passVercelProtection: [
    async ({ context, baseURL }, provide) => {
      await passVercelProtection(context, baseURL);
      await provide();
    },
    { auto: true },
  ],
  signIn: async ({ context, baseURL }, provide) => {
    const url = requireBaseUrl(baseURL);
    await provide((sessionToken) =>
      addSessionCookie(context, url, sessionToken),
    );
  },
  openOwnerDashboard: async ({ page, signIn }, provide) => {
    await provide(async ({ domain, sessionToken }) => {
      await signIn(sessionToken);
      await chooseTenant(page, domain);
    });
  },
});

export const sidebar = (page: Page) =>
  page.getByRole('complementary', { name: messages.sidebar.ariaLabel });

export const sidebarLink = (page: Page, label: string) =>
  sidebar(page).getByRole('link', { name: label, exact: true });

export const openSidebarPage = async (page: Page, label: string) => {
  await sidebarLink(page, label).click();
};
