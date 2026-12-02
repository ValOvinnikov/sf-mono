import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { customRender, screen } from '@platform/testing/custom-render';
import {
  MOCK_TENANT_ROOT_DOMAIN,
  CREATE_WORKSPACE_STEP_TITLE,
  SEED_CONTENT_STEP_TITLE,
  ISSUE_READ_CREDENTIALS_STEP_TITLE,
  CONNECT_DOMAIN_STEP_TITLE,
  WIRE_UP_CMS_STEP_TITLE,
  CONFIRM_CONTENT_STEP_TITLE,
} from '@platform/testing/tenants/fixtures';
import {
  CONTENT_SOURCE,
  CORE_PROVISIONING_STEPS,
} from '@shinefold/db/constants';

import { AddTenantWizard } from './add-tenant-wizard';

vi.mock('@platform/server/tenants/create-tenant-action', () => ({
  createTenantAction: vi.fn(),
}));

const setup = customRender(AddTenantWizard, {
  rootDomain: MOCK_TENANT_ROOT_DOMAIN,
  newTenantContentSource: CONTENT_SOURCE.SANITY,
});

describe(`<${AddTenantWizard.name}/>`, () => {
  describe('while new sites start on Sanity', () => {
    beforeEach(() => {
      setup();
    });

    it('puts the page title above the Tenant details step heading', () => {
      const pageHeading = screen.getByRole('heading', {
        level: 1,
        name: 'Add tenant',
      });
      const cardHeading = screen.getByRole('heading', {
        level: 2,
        name: 'Tenant details',
      });

      expect(pageHeading).toBeVisible();
      expect(cardHeading).toBeVisible();
    });

    it('lists Details and every core provisioning step, with Details active', () => {
      const rail = screen.getByRole('list', {
        name: 'Provisioning steps',
      });
      const items = screen.getAllByRole('listitem');

      expect(items).toHaveLength(CORE_PROVISIONING_STEPS.length + 1);
      expect(items[0]).toHaveAttribute(ARIA_ATTRIBUTE.CURRENT, 'step');
      expect(rail).toHaveTextContent('Details');
      expect(rail).toHaveTextContent(CREATE_WORKSPACE_STEP_TITLE);
      expect(rail).toHaveTextContent(SEED_CONTENT_STEP_TITLE);
      expect(rail).toHaveTextContent(ISSUE_READ_CREDENTIALS_STEP_TITLE);
      expect(rail).toHaveTextContent(CONNECT_DOMAIN_STEP_TITLE);
      expect(rail).toHaveTextContent(WIRE_UP_CMS_STEP_TITLE);
      expect(rail).toHaveTextContent(CONFIRM_CONTENT_STEP_TITLE);
    });

    it('shows the tenant name field in the Details form', () => {
      const nameInput = screen.getByRole('textbox', { name: 'Tenant name' });

      expect(nameInput).toBeVisible();
    });
  });

  it('lists only the three Postgres steps while new sites start on Postgres', () => {
    setup({ newTenantContentSource: CONTENT_SOURCE.POSTGRES });

    const items = screen.getAllByRole('listitem');
    const stepTitles = items.map((item) => item.textContent);

    expect(stepTitles).toEqual([
      expect.stringContaining('Details'),
      expect.stringContaining(CONNECT_DOMAIN_STEP_TITLE),
      expect.stringContaining(SEED_CONTENT_STEP_TITLE),
      expect.stringContaining(CONFIRM_CONTENT_STEP_TITLE),
    ]);
  });
});
