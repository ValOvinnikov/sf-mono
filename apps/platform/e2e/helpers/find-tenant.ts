import { makeEnTranslator } from '@platform/testing/en-translator';
import { adminRoutes } from '@platform/utils/routes/routes';
import { expect, type Locator, type Page } from '@playwright/test';
import type { TMaybeUndefined } from '@shinefold/config';

import { messages } from './messages';
import { qaScratchOwner } from './qa-env';

export type TFoundTenant = {
  id: string;
  name: string;
};

const tTable = makeEnTranslator('tenantsTable');
const TENANT_ID_IN_HREF = new RegExp(
  `^${adminRoutes.tenantOverview('([^/?#]+)')}`,
);
const TENANT_NAME_IN_MANAGE_LABEL = new RegExp(
  `^${tTable('manageAriaLabel', { tenantName: '(.+)' })}$`,
);

export const manageLinkByName = (page: Page, tenantName: string) =>
  page.getByRole('link', {
    name: tTable('manageAriaLabel', { tenantName }),
    exact: true,
  });

export const tenantRowByDomain = (page: Page, domain: string) =>
  page.getByRole('row').filter({ hasText: domain });

const manageLinkByDomain = (page: Page, domain: string) =>
  tenantRowByDomain(page, domain).getByRole('link', {
    name: TENANT_NAME_IN_MANAGE_LABEL,
  });

export const findTenant = async (
  page: Page,
  search: string,
  manageLink: Locator,
): Promise<TMaybeUndefined<TFoundTenant>> => {
  await page.goto(adminRoutes.tenants({ shouldShowArchived: true, search }));
  await expect(
    page.getByRole('heading', { level: 1, name: messages.tenantsView.title }),
  ).toBeVisible();
  const matches = await manageLink.count();
  if (matches > 1) {
    throw new Error(`${matches} tenants match "${search}"; expected one.`);
  }
  if (!matches) {
    return undefined;
  }
  const [href, label] = await Promise.all([
    manageLink.getAttribute('href'),
    manageLink.getAttribute('aria-label'),
  ]);
  const id = href?.match(TENANT_ID_IN_HREF)?.[1];
  const name = label?.match(TENANT_NAME_IN_MANAGE_LABEL)?.[1];
  return id && name ? { id, name } : undefined;
};

export const findScratchTenant = async (page: Page): Promise<TFoundTenant> => {
  const { domain } = qaScratchOwner();
  const tenant = await findTenant(
    page,
    domain,
    manageLinkByDomain(page, domain),
  );
  if (!tenant) {
    throw new Error(`No tenant serves ${domain}.`);
  }
  return tenant;
};
