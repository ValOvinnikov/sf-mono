import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';

export const mockPostSummaryDb = () => ({
  queries: {
    contentDocuments: { getContentDocument: vi.fn() },
    aiAssists: { countAiAssistsThisMonth: vi.fn() },
    settingsFeatures: { getAiAssistanceMode: vi.fn() },
  },
});

export const MOCK_POST_EDITOR_CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
