import { PinnedTenantsProvider } from '@platform/components/features/tenants/pinned-tenants-provider';
import { HTML_TAG } from '@platform/constants/html-tag';
import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  boxOf,
  boxOfButton,
  elementAtCentreOf,
  isOnOneLine,
} from '@platform/testing/parity/element-box';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { pinLabelsFor } from '@platform/testing/pinned-tenants/pin-labels';
import { mockTenantsListQuery } from '@platform/testing/tenants/fixtures';
import {
  MOCK_TENANT_DOMAIN,
  MOCK_TENANT_NAME,
} from '@platform/testing/tenants/tenant-identity';
import { mockTenantsPageRow } from '@platform/testing/tenants/tenants-page-row';
import { page } from 'vitest/browser';

import { TenantsTable } from './tenants-table';

const tTable = makeEnTranslator('tenantsTable');
const tPlan = makeEnTranslator('planNames');
const { pinLabel } = pinLabelsFor(MOCK_TENANT_NAME);
const MANAGE_LABEL = tTable('manageAriaLabel', {
  tenantName: MOCK_TENANT_NAME,
});
const MOCK_TENANT = mockTenantsPageRow();
const PLAN_NAME = tPlan(MOCK_TENANT.plan);

const renderTenantsTable = (device: TPreviewDevice) =>
  renderScreen(
    <PinnedTenantsProvider pinnedTenants={[]}>
      <TenantsTable
        tenants={[MOCK_TENANT]}
        total={1}
        totalPages={1}
        listQuery={mockTenantsListQuery()}
        toolbar={null}
      />
    </PinnedTenantsProvider>,
    device,
  );

const boxOfText = (text: string) =>
  boxOf(page.getByText(text, { exact: true }));

const manageLink = () =>
  page.getByRole('link', { name: MANAGE_LABEL, exact: true });

describe(`<${TenantsTable.name}/> in a browser`, () => {
  describe('on a phone', () => {
    beforeEach(async () => {
      await renderTenantsTable(PREVIEW_DEVICE.PHONE);
    });

    it('sets the pin at the end of the name line, over the details', async () => {
      const name = boxOfText(MOCK_TENANT_NAME);
      const pin = boxOfButton(pinLabel);

      expect(isOnOneLine(name, pin)).toBe(true);
      expect(pin.left).toBeGreaterThan(name.right);
      expect(boxOfText(PLAN_NAME).top).toBeGreaterThanOrEqual(pin.bottom);
      await page.screenshot();
    });

    it('opens the tenant from the details of its row', () => {
      const tapped = elementAtCentreOf(boxOfText(PLAN_NAME));

      expect(tapped?.closest('a')).toBe(manageLink().element());
    });

    it('pins from the pin alone', () => {
      const pin = page.getByRole('button', { name: pinLabel }).element();

      const tapped = elementAtCentreOf(pin.getBoundingClientRect());

      expect(tapped?.closest(HTML_TAG.BUTTON)).toBe(pin);
    });
  });

  describe('on a desktop', () => {
    beforeEach(async () => {
      await renderTenantsTable(PREVIEW_DEVICE.DESKTOP);
    });

    it('keeps the domain outside the link', async () => {
      const tapped = elementAtCentreOf(boxOfText(MOCK_TENANT_DOMAIN));

      expect(tapped?.closest('a')).toBeNull();
      await page.screenshot();
    });

    it('shows Manage on the row line', async () => {
      await expect.element(manageLink()).toBeVisible();
      expect(
        isOnOneLine(boxOfText(MOCK_TENANT_NAME), boxOf(manageLink())),
      ).toBe(true);
    });
  });
});
