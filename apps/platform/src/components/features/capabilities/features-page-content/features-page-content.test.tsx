import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import messages from '@platform/i18n/messages/en.json';
import { expectArchivedOffersNoSave } from '@platform/testing/assert-archived-save';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockDbConstants } from '@platform/testing/mock-db-constants';
import {
  MOCK_AI_ASSISTS_USED,
  mockSettingsFeaturesValues,
  mockUnsavedSettingsFeaturesAndPreset,
} from '@platform/testing/settings-features/fixtures';
import {
  mockReadyTenant,
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockTenant,
} from '@platform/testing/tenants/fixtures';
import { CAPABILITY } from '@shinefold/config';
import {
  AI_ASSISTANCE_MODE,
  ANALYTICS_PROVIDER,
  TENANT_PLAN,
} from '@shinefold/config/constants';
import {
  DEFAULT_AI_ASSISTANCE_MODE,
  PLAN_ENTITLEMENTS,
} from '@shinefold/db/constants';
import type { countAiAssistsThisMonth } from '@shinefold/db/queries/ai-assists';
import type {
  getAiAssistanceMode,
  getSettingsFeaturesAndPreset,
} from '@shinefold/db/queries/settings-features';
import type { getStoredTenantAnalytics } from '@shinefold/db/queries/tenant-analytics';
import { MOCK_GOOGLE_ANALYTICS } from '@shinefold/db/testing/tenant-analytics/fixtures';
import { mockEntitlementGrant } from '@shinefold/db/testing/tenant-entitlement-grants/mock-entitlement-grant';

import { FeaturesPageContent } from './features-page-content';

const {
  getSettingsFeaturesAndPresetMock,
  getStoredTenantAnalyticsMock,
  getAiAssistanceModeMock,
  countAiAssistsThisMonthMock,
} = vi.hoisted(() => ({
  getSettingsFeaturesAndPresetMock:
    vi.fn<typeof getSettingsFeaturesAndPreset>(),
  getStoredTenantAnalyticsMock: vi.fn<typeof getStoredTenantAnalytics>(),
  getAiAssistanceModeMock: vi.fn<typeof getAiAssistanceMode>(),
  countAiAssistsThisMonthMock: vi.fn<typeof countAiAssistsThisMonth>(),
}));

vi.mock('@shinefold/db', async () => ({
  ...(await mockDbConstants()),
  queries: {
    settingsFeatures: {
      getSettingsFeaturesAndPreset: getSettingsFeaturesAndPresetMock,
      getAiAssistanceMode: getAiAssistanceModeMock,
    },
    tenantAnalytics: {
      getStoredTenantAnalytics: getStoredTenantAnalyticsMock,
    },
    aiAssists: { countAiAssistsThisMonth: countAiAssistsThisMonthMock },
  },
}));

vi.mock('@platform/server/auth/auth');

vi.mock('@platform/utils/env/env');

const { toggleLabel, analyticsIdLabel, aiAssistance } =
  messages.featuresSettings;
const tAiAssistance = makeEnTranslator('featuresSettings.aiAssistance');
const MEASUREMENT_ID_LABEL =
  analyticsIdLabel[ANALYTICS_PROVIDER.GOOGLE_ANALYTICS];

const setup = customRenderAsync(FeaturesPageContent, {
  tenant: mockReadyTenant({ plan: TENANT_PLAN.FREE }),
});

describe(`<${FeaturesPageContent.name}/>`, () => {
  beforeEach(() => {
    getSettingsFeaturesAndPresetMock.mockResolvedValue(
      mockUnsavedSettingsFeaturesAndPreset(),
    );
    getStoredTenantAnalyticsMock.mockResolvedValue(undefined);
    getAiAssistanceModeMock.mockResolvedValue(DEFAULT_AI_ASSISTANCE_MODE);
    countAiAssistsThisMonthMock.mockResolvedValue(MOCK_AI_ASSISTS_USED);
  });

  it("shows the tenant's saved feature toggles", async () => {
    getSettingsFeaturesAndPresetMock.mockResolvedValueOnce({
      ...mockUnsavedSettingsFeaturesAndPreset(),
      features: mockSettingsFeaturesValues({ contactFormEnabled: true }),
    });

    await setup({ tenant: mockReadyTenant({ plan: TENANT_PLAN.GROWTH }) });

    const bookmarksSwitch = screen.getByRole('switch', {
      name: toggleLabel[CAPABILITY.BOOKMARKS],
    });
    const contactFormSwitch = screen.getByRole('switch', {
      name: toggleLabel[CAPABILITY.CONTACT_FORM],
    });

    expect(getSettingsFeaturesAndPresetMock).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
    );
    expect(bookmarksSwitch).not.toBeChecked();
    expect(contactFormSwitch).toBeChecked();
  });

  it('enables the Growth-only toggles on the Growth plan', async () => {
    await setup({ tenant: mockReadyTenant({ plan: TENANT_PLAN.GROWTH }) });

    const readerAccountsSwitch = screen.getByRole('switch', {
      name: toggleLabel[CAPABILITY.READER_ACCOUNTS],
    });

    expect(readerAccountsSwitch).toBeEnabled();
  });

  describe('on the Free plan', () => {
    it('locks the Growth-only toggles', async () => {
      await setup();

      const readerAccountsSwitch = screen.getByRole('switch', {
        name: toggleLabel[CAPABILITY.READER_ACCOUNTS],
      });
      const bookmarksSwitch = screen.getByRole('switch', {
        name: toggleLabel[CAPABILITY.BOOKMARKS],
      });
      const consentSwitch = screen.getByRole('switch', {
        name: toggleLabel[CAPABILITY.CONSENT_BANNER],
      });

      expect(readerAccountsSwitch).toHaveAttribute(
        ARIA_ATTRIBUTE.DISABLED,
        String(true),
      );
      expect(bookmarksSwitch).toHaveAttribute(
        ARIA_ATTRIBUTE.DISABLED,
        String(true),
      );
      expect(consentSwitch).toBeEnabled();
    });

    it('unchecks a Growth-only toggle left on by a plan downgrade', async () => {
      getSettingsFeaturesAndPresetMock.mockResolvedValueOnce({
        ...mockUnsavedSettingsFeaturesAndPreset(),
        features: mockSettingsFeaturesValues({ bookmarksEnabled: true }),
      });

      await setup();

      const bookmarksSwitch = screen.getByRole('switch', {
        name: toggleLabel[CAPABILITY.BOOKMARKS],
      });

      expect(bookmarksSwitch).not.toBeChecked();
      expect(bookmarksSwitch).toHaveAttribute(
        ARIA_ATTRIBUTE.DISABLED,
        String(true),
      );
    });

    describe('with a Google Analytics id kept from a paid plan', () => {
      beforeEach(async () => {
        getStoredTenantAnalyticsMock.mockResolvedValueOnce(
          MOCK_GOOGLE_ANALYTICS,
        );
        await setup();
      });

      it('leaves the consent banner off and unlocked', () => {
        const consentSwitch = screen.getByRole('switch', {
          name: toggleLabel[CAPABILITY.CONSENT_BANNER],
        });

        expect(consentSwitch).not.toBeChecked();
        expect(consentSwitch).toBeEnabled();
      });

      it('shows the id read-only', () => {
        const field = screen.getByRole('textbox', {
          name: MEASUREMENT_ID_LABEL,
        });

        expect(getStoredTenantAnalyticsMock).toHaveBeenCalledWith(
          MOCK_TENANT_ID,
        );
        expect(field).toHaveValue(MOCK_GOOGLE_ANALYTICS.analyticsId);
        expect(field).toHaveAttribute('readonly');
      });
    });
  });

  it('shows the consent banner on and locked while a Google Analytics id is stored', async () => {
    getStoredTenantAnalyticsMock.mockResolvedValueOnce(MOCK_GOOGLE_ANALYTICS);

    await setup({ tenant: mockReadyTenant({ plan: TENANT_PLAN.STARTER }) });

    const consentSwitch = screen.getByRole('switch', {
      name: toggleLabel[CAPABILITY.CONSENT_BANNER],
    });

    expect(consentSwitch).toBeChecked();
    expect(consentSwitch).toHaveAttribute(
      ARIA_ATTRIBUTE.DISABLED,
      String(true),
    );
  });

  it('lets a Starter owner edit the analytics id', async () => {
    await setup({ tenant: mockReadyTenant({ plan: TENANT_PLAN.STARTER }) });

    const field = screen.getByRole('textbox', { name: MEASUREMENT_ID_LABEL });

    expect(field).toHaveValue('');
    expect(field).not.toHaveAttribute('readonly');
  });

  it('shows the archived notice and offers no Save for an archived tenant', async () => {
    await setup({
      tenant: mockReadyTenant({
        plan: TENANT_PLAN.FREE,
        deprovisionedAt: MOCK_ARCHIVED_AT,
      }),
    });

    expectArchivedOffersNoSave();
  });

  describe('grants', () => {
    const grantTrigger = {
      name: makeEnTranslator('grantEntitlement')('triggerAriaLabel', {
        item: toggleLabel[CAPABILITY.READER_ACCOUNTS],
      }),
    };

    it('unlocks a capability granted beyond the plan and says it is granted', async () => {
      await setup({
        tenant: mockTenant({ plan: TENANT_PLAN.FREE }, [
          mockEntitlementGrant({ key: CAPABILITY.READER_ACCOUNTS }),
        ]),
      });

      const readerAccountsSwitch = screen.getByRole('switch', {
        name: toggleLabel[CAPABILITY.READER_ACCOUNTS],
      });
      const granted = screen.getByText(messages.grantedBadge.label);

      expect(readerAccountsSwitch).toBeEnabled();
      expect(granted).toBeVisible();
    });

    it('offers the grant action when the page may grant', async () => {
      await setup({ canGrantEntitlements: true });

      const grant = screen.getByRole('button', grantTrigger);

      expect(grant).toBeVisible();
    });

    it('offers no grant action by default', async () => {
      await setup();

      const grant = screen.queryByRole('button', grantTrigger);

      expect(grant).not.toBeInTheDocument();
    });

    it('offers no grant action on an archived tenant', async () => {
      await setup({
        canGrantEntitlements: true,
        tenant: mockTenant({ deprovisionedAt: MOCK_ARCHIVED_AT }),
      });

      const grant = screen.queryByRole('button', grantTrigger);

      expect(grant).not.toBeInTheDocument();
    });
  });
  describe('AI assistance', () => {
    it.each([AI_ASSISTANCE_MODE.ON_REQUEST, AI_ASSISTANCE_MODE.OFF])(
      'selects the stored %s mode',
      async (mode) => {
        getAiAssistanceModeMock.mockResolvedValueOnce(mode);

        await setup();
        const option = screen.getByRole('radio', {
          name: aiAssistance.modeLabel[mode],
        });

        expect(option).toBeChecked();
        expect(getAiAssistanceModeMock).toHaveBeenCalledWith(MOCK_TENANT_ID);
      },
    );

    it("counts this month's assists against the plan's allowance", async () => {
      const allowance =
        PLAN_ENTITLEMENTS[TENANT_PLAN.STARTER].aiAssistsPerMonth;

      await setup({ tenant: mockReadyTenant({ plan: TENANT_PLAN.STARTER }) });
      const meter = screen.getByRole('meter', {
        name: tAiAssistance('meterLabel', {
          used: MOCK_AI_ASSISTS_USED,
          total: allowance,
        }),
      });

      expect(meter).toBeInTheDocument();
      expect(countAiAssistsThisMonthMock).toHaveBeenCalledWith(MOCK_TENANT_ID);
    });
  });
});
