import { AI_ASSISTANCE_MODE, HTTP_STATUS } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import {
  MOCK_SKIM_SUMMARY,
  mockSkimDraftInput,
} from '@shinefold/service/testing/editorial/fixtures';
import { okResult } from '@shinefold/utils';
import { AI_ASSISTANCE_LOG } from '@web/constants/ai-assistance';
import { SKIM_GENERATION_MODEL } from '@web/constants/generate-skim';
import { draftSummary } from '@web/server/skim/draft-summary/draft-summary';
import { saveSummaryDraft } from '@web/server/skim/save-summary-draft/save-summary-draft';
import { mockAiAssistsClaim } from '@web/testing/server/ai-assists/fixtures';
import { MOCK_SUGGESTION_API_KEY } from '@web/testing/server/ai-suggestion/fixtures';
import { getPublishedPostBodyMock } from '@web/testing/server/skim/skim-service';
import { MOCK_ERROR } from '@web/testing/shared/error/fixtures';
import {
  MOCK_TENANT_ID,
  MOCK_TENANT_STORE_CONTEXT,
  mockTenantWriteContext,
} from '@web/testing/shared/tenant/fixtures';
import { logger } from '@web/utils/logger/logger';

import { generatePostSkim } from './generate-post-skim';

vi.mock(
  '@shinefold/db',
  () => import('@web/testing/server/ai-assistance/ai-assistance-db'),
);

vi.mock(
  '@shinefold/service',
  () => import('@web/testing/server/skim/skim-service'),
);

vi.mock('@web/server/skim/draft-summary/draft-summary');
vi.mock('@web/server/skim/save-summary-draft/save-summary-draft');

const { getAiAssistanceMode } = vi.mocked(queries.settingsFeatures);
const { claimAiAssists } = vi.mocked(queries.aiAssists);

const { postId: MOCK_POST_ID } = mockSkimDraftInput();
const MOCK_WRITE_CONTEXT = mockTenantWriteContext();

const generate = (writeContext = MOCK_WRITE_CONTEXT) =>
  generatePostSkim({
    postId: MOCK_POST_ID,
    apiKey: MOCK_SUGGESTION_API_KEY,
    readTenant: MOCK_TENANT_STORE_CONTEXT,
    writeContext,
  });

const expectNothingSentOrWritten = () => {
  expect(claimAiAssists).not.toHaveBeenCalled();
  expect(getPublishedPostBodyMock).not.toHaveBeenCalled();
  expect(draftSummary).not.toHaveBeenCalled();
  expect(saveSummaryDraft).not.toHaveBeenCalled();
};

describe(generatePostSkim, () => {
  beforeEach(() => {
    claimAiAssists.mockResolvedValue(mockAiAssistsClaim());
    getPublishedPostBodyMock.mockResolvedValue(okResult([]));
    vi.mocked(draftSummary).mockResolvedValue(okResult(MOCK_SKIM_SUMMARY));
    vi.mocked(saveSummaryDraft).mockResolvedValue(okResult());
  });

  it.each([AI_ASSISTANCE_MODE.AUTOMATIC, AI_ASSISTANCE_MODE.ON_REQUEST])(
    'writes the summary into the draft when AI assistance is %s',
    async (mode) => {
      getAiAssistanceMode.mockResolvedValue(mode);

      const result = await generate();

      expect(result).toEqual({
        isGenerated: true,
        count: MOCK_SKIM_SUMMARY.length,
      });
      expect(getAiAssistanceMode).toHaveBeenCalledWith(MOCK_TENANT_ID);
      expect(claimAiAssists).toHaveBeenCalledWith(MOCK_TENANT_ID, 1);
      expect(saveSummaryDraft).toHaveBeenCalledWith(
        {
          postId: MOCK_POST_ID,
          summary: MOCK_SKIM_SUMMARY,
          model: SKIM_GENERATION_MODEL,
        },
        MOCK_TENANT_STORE_CONTEXT,
      );
    },
  );

  it('sends nothing and writes nothing when AI assistance is off', async () => {
    getAiAssistanceMode.mockResolvedValue(AI_ASSISTANCE_MODE.OFF);

    const result = await generate();

    expect(result).toMatchObject({
      isGenerated: false,
      status: HTTP_STATUS.FORBIDDEN,
      isAssistanceOff: true,
    });
    expectNothingSentOrWritten();
  });

  it('refuses and logs when the AI assistance setting cannot be read', async () => {
    getAiAssistanceMode.mockRejectedValue(MOCK_ERROR);

    const result = await generate();

    expect(result).toMatchObject({
      isGenerated: false,
      status: HTTP_STATUS.SERVICE_UNAVAILABLE,
      isAssistanceOff: false,
    });
    expect(logger.error).toHaveBeenCalledWith(
      AI_ASSISTANCE_LOG.MODE_LOOKUP_FAILED,
      { tenantId: MOCK_TENANT_ID, postId: MOCK_POST_ID, error: MOCK_ERROR },
    );
    expectNothingSentOrWritten();
  });

  it('reads no setting for a request with no tenant', async () => {
    const result = await generate({
      ...MOCK_WRITE_CONTEXT,
      tenantId: undefined,
    });

    expect(result).toMatchObject({ isGenerated: true });
    expect(getAiAssistanceMode).not.toHaveBeenCalled();
  });
});
