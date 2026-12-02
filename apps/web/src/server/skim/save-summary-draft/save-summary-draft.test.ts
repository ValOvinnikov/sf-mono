import { queries } from '@shinefold/db';
import type * as ServiceModule from '@shinefold/service';
import {
  MOCK_SKIM_MODEL,
  mockSkimDraftInput,
} from '@shinefold/service/testing/editorial/fixtures';
import { okResult } from '@shinefold/utils';
import {
  MOCK_TENANT_ID,
  MOCK_TENANT_SANITY_CONTEXT,
  MOCK_TENANT_STORE_CONTEXT,
} from '@web/testing/shared/tenant/fixtures';

import { saveSummaryDraft } from './save-summary-draft';

const { saveSkimDraftMock } = vi.hoisted(() => ({
  saveSkimDraftMock: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { setPostSummaryDraft: vi.fn() } },
}));

vi.mock('@shinefold/service', async (importActual) => ({
  isTenantStoreContext: (await importActual<typeof ServiceModule>())
    .isTenantStoreContext,
  service: {
    editorial: { skim: { v1: { saveSkimDraft: saveSkimDraftMock } } },
  },
}));

const MOCK_NOW = '2026-12-02T09:30:00.000Z';
const MOCK_INPUT = mockSkimDraftInput();

describe(saveSummaryDraft, () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(MOCK_NOW));
    vi.mocked(queries.contentDocuments.setPostSummaryDraft).mockResolvedValue(
      true,
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("writes a store tenant's summary, dated and attributed, into the draft", async () => {
    const result = await saveSummaryDraft(
      MOCK_INPUT,
      MOCK_TENANT_STORE_CONTEXT,
    );

    expect(result.ok).toBe(true);
    expect(queries.contentDocuments.setPostSummaryDraft).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_INPUT.postId,
      {
        _type: 'postTakeaways',
        summary: MOCK_INPUT.summary,
        generatedAt: MOCK_NOW,
        model: MOCK_SKIM_MODEL,
      },
    );
    expect(saveSkimDraftMock).not.toHaveBeenCalled();
  });

  it('fails when the store refuses the write', async () => {
    vi.mocked(queries.contentDocuments.setPostSummaryDraft).mockResolvedValue(
      false,
    );

    const result = await saveSummaryDraft(
      MOCK_INPUT,
      MOCK_TENANT_STORE_CONTEXT,
    );

    expect(result.ok).toBe(false);
  });

  it("saves a Sanity tenant's summary through the service", async () => {
    saveSkimDraftMock.mockResolvedValue(okResult(undefined));

    const result = await saveSummaryDraft(
      MOCK_INPUT,
      MOCK_TENANT_SANITY_CONTEXT,
    );

    expect(result.ok).toBe(true);
    expect(saveSkimDraftMock).toHaveBeenCalledWith(
      MOCK_INPUT,
      MOCK_TENANT_SANITY_CONTEXT,
    );
    expect(queries.contentDocuments.setPostSummaryDraft).not.toHaveBeenCalled();
  });
});
