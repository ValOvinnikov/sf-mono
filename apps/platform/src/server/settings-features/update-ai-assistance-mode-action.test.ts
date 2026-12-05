import { faker } from '@faker-js/faker';
import { SETTINGS_FEATURES_LOG } from '@platform/constants/settings-features';
import { auth } from '@platform/server/auth/auth';
import { requireTenantMembership } from '@platform/server/auth/require-tenant-membership';
import { revalidateSiteConfig } from '@platform/server/site-config/revalidate-site-config';
import {
  MOCK_OPERATOR_EMAIL,
  MOCK_OPERATOR_ID,
} from '@platform/testing/admins/operator';
import {
  mockEditorMembershipContext,
  mockMembership,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import { mockDbConstants } from '@platform/testing/mock-db-constants';
import { MOCK_TENANT_ID, mockTenant } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import {
  type TMaybeNull,
  ACTION_OUTCOME,
  AUDIT_ACTION,
  AUDIT_TARGET_TYPE,
  NEXT_NAVIGATION_ERROR,
} from '@shinefold/config';
import {
  AI_ASSISTANCE_MODE,
  type TAiAssistanceMode,
} from '@shinefold/config/constants';
import type { Session } from 'next-auth';

import { updateAiAssistanceModeAction } from './update-ai-assistance-mode-action';

faker.seed(8907);

const { upsertSettingsFeaturesMock, insertAuditEventMock } = vi.hoisted(() => ({
  upsertSettingsFeaturesMock: vi.fn(),
  insertAuditEventMock: vi.fn(),
}));

vi.mock('@platform/server/auth/require-tenant-membership');

vi.mock('@platform/server/auth/auth');

vi.mock('@platform/server/site-config/revalidate-site-config');

vi.mock('@shinefold/db', async () => ({
  ...(await mockDbConstants()),
  queries: {
    settingsFeatures: { upsertSettingsFeatures: upsertSettingsFeaturesMock },
    auditEvents: { insertAuditEvent: insertAuditEventMock },
  },
}));

const authMock = vi.mocked<() => Promise<TMaybeNull<Partial<Session>>>>(auth);

describe(updateAiAssistanceModeAction, () => {
  beforeEach(() => {
    authMock.mockResolvedValue({
      user: { id: MOCK_OPERATOR_ID, email: MOCK_OPERATOR_EMAIL },
    });
  });

  describe('for a manager', () => {
    beforeEach(() => {
      vi.mocked(requireTenantMembership).mockResolvedValueOnce(
        mockMembershipContext(
          mockTenant({ id: MOCK_TENANT_ID }),
          mockMembership({ tenantId: MOCK_TENANT_ID }),
        ),
      );
    });

    it.each(Object.values(AI_ASSISTANCE_MODE))(
      'stores %s alone and revalidates the site',
      async (aiAssistanceMode) => {
        const result = await updateAiAssistanceModeAction(
          MOCK_TENANT_ID,
          aiAssistanceMode,
        );

        expect(result).toEqual({ outcome: ACTION_OUTCOME.SUCCESS });
        expect(upsertSettingsFeaturesMock).toHaveBeenCalledWith(
          MOCK_TENANT_ID,
          { aiAssistanceMode },
        );
        expect(revalidateSiteConfig).toHaveBeenCalledWith(MOCK_TENANT_ID);
      },
    );

    it('records a SETTINGS_UPDATED audit event with the new mode', async () => {
      await updateAiAssistanceModeAction(
        MOCK_TENANT_ID,
        AI_ASSISTANCE_MODE.OFF,
      );

      expect(insertAuditEventMock).toHaveBeenCalledWith({
        actorId: MOCK_OPERATOR_ID,
        action: AUDIT_ACTION.SETTINGS_UPDATED,
        targetType: AUDIT_TARGET_TYPE.SETTINGS_FEATURES,
        targetId: MOCK_TENANT_ID,
        details: { aiAssistanceMode: AI_ASSISTANCE_MODE.OFF },
      });
    });

    it('logs a failed write and returns a server error', async () => {
      upsertSettingsFeaturesMock.mockRejectedValueOnce(
        new Error(faker.lorem.words(3)),
      );

      const result = await updateAiAssistanceModeAction(
        MOCK_TENANT_ID,
        AI_ASSISTANCE_MODE.AUTOMATIC,
      );

      expect(result).toEqual({ outcome: ACTION_OUTCOME.SERVER_ERROR });
      expect(logger.error).toHaveBeenCalledWith(
        SETTINGS_FEATURES_LOG.AI_ASSISTANCE_UPDATE_FAILED,
        expect.objectContaining({ tenantId: MOCK_TENANT_ID }),
      );
      expect(revalidateSiteConfig).not.toHaveBeenCalled();
    });
  });

  it('refuses an editor and writes nothing', async () => {
    vi.mocked(requireTenantMembership).mockResolvedValueOnce(
      mockEditorMembershipContext(mockTenant({ id: MOCK_TENANT_ID })),
    );

    await expect(
      updateAiAssistanceModeAction(MOCK_TENANT_ID, AI_ASSISTANCE_MODE.OFF),
    ).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
    expect(upsertSettingsFeaturesMock).not.toHaveBeenCalled();
  });

  it('rejects an unknown mode before reaching the tenant gate', async () => {
    const result = await updateAiAssistanceModeAction(
      MOCK_TENANT_ID,
      faker.lorem.word() as TAiAssistanceMode,
    );

    expect(result).toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      fieldErrors: {},
    });
    expect(requireTenantMembership).not.toHaveBeenCalled();
  });
});
