import { makeEnTranslator } from '@platform/testing/en-translator';
import { adminRoutes } from '@platform/utils/routes/routes';
import { expect, type Browser, type Page } from '@playwright/test';
import type { TMaybeUndefined } from '@shinefold/config';

import { confirmDialog } from './content-editor';
import { qaOperatorSessionToken } from './qa-env';
import { addSessionCookie, passVercelProtection } from './test';

const tControl = makeEnTranslator('deprovisionTenantControl');
const tConfirm = makeEnTranslator('confirmDialog');
const tTable = makeEnTranslator('tenantsTable');
const TENANT_ID_IN_HREF = new RegExp(
  `^${adminRoutes.tenantOverview('([^/?#]+)')}`,
);
// The Danger page stops polling a deprovisioning run after about five minutes.
export const DEPROVISION_TIMEOUT_MS = 5 * 60_000;

const findTenantId = async (
  page: Page,
  siteName: string,
): Promise<TMaybeUndefined<string>> => {
  await page.goto(
    adminRoutes.tenants({ shouldShowArchived: true, search: siteName }),
  );
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: makeEnTranslator('tenantsView')('title'),
    }),
  ).toBeVisible();
  const manage = page.getByRole('link', {
    name: tTable('manageAriaLabel', { tenantName: siteName }),
    exact: true,
  });
  if (!(await manage.count())) {
    return undefined;
  }
  const href = await manage.getAttribute('href');
  return href?.match(TENANT_ID_IN_HREF)?.[1];
};

const confirmByName = async (
  page: Page,
  { trigger, title, confirm }: Record<'trigger' | 'title' | 'confirm', string>,
  siteName: string,
) => {
  await page.getByRole('button', { name: trigger, exact: true }).click();
  await page
    .getByRole('alertdialog', { name: title })
    .getByRole('textbox', {
      name: tConfirm('confirmLabel', { name: siteName }),
    })
    .fill(siteName);
  await confirmDialog(page, title, confirm);
};

const deleteThroughDangerPage = async (
  page: Page,
  tenantId: string,
  siteName: string,
) => {
  await page.goto(adminRoutes.tenantDanger(tenantId));
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: makeEnTranslator('tenantDangerPage')('title'),
    }),
  ).toBeVisible();
  const deleteTrigger = page.getByRole('button', {
    name: tControl('deleteTriggerButton'),
    exact: true,
  });
  if (!(await deleteTrigger.isVisible())) {
    await confirmByName(
      page,
      {
        trigger: tControl('triggerButton'),
        title: tControl('dialogTitle', { name: siteName }),
        confirm: tControl('confirmButton'),
      },
      siteName,
    );
  }
  await expect(deleteTrigger).toBeVisible({ timeout: DEPROVISION_TIMEOUT_MS });
  await confirmByName(
    page,
    {
      trigger: tControl('deleteTriggerButton'),
      title: tControl('deleteDialogTitle', { name: siteName }),
      confirm: tControl('deleteConfirmButton'),
    },
    siteName,
  );
  await expect(page).toHaveURL(new RegExp(`${adminRoutes.tenants()}$`));
};

export const deleteSiteAsOperator = async (
  browser: Browser,
  baseURL: string,
  siteName: string,
) => {
  const context = await browser.newContext({ baseURL });
  try {
    await passVercelProtection(context, baseURL);
    await addSessionCookie(context, baseURL, qaOperatorSessionToken());
    const page = await context.newPage();
    const tenantId = await findTenantId(page, siteName);
    if (tenantId) {
      await deleteThroughDangerPage(page, tenantId, siteName);
    }
  } finally {
    await context.close();
  }
};
