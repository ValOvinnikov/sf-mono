import type { TAiAssistsClaim } from '@shinefold/db/queries/ai-assists/claim-ai-assists';
import { createMockFaker } from '@web/testing/mock-faker';
import { MOCK_TENANT_ID } from '@web/testing/shared/tenant/fixtures';

const mockFaker = createMockFaker(89052);

const MOCK_CLAIM_MONTH = mockFaker.date.recent().toISOString().slice(0, 10);

export const mockAiAssistsClaim = (assists = 1): TAiAssistsClaim => ({
  tenantId: MOCK_TENANT_ID,
  month: MOCK_CLAIM_MONTH,
  assists,
});
