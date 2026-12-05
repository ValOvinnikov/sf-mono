import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import {
  POST_SUMMARY_REFUSAL,
  POST_SUMMARY_REGENERATE_PATH,
} from '@platform/constants/post-summary';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_REVALIDATE_SECRET,
  MOCK_WEB_APP_URL,
} from '@platform/testing/env/fixtures';
import { mockedEnv } from '@platform/testing/env/mocked-env';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { stubWebRevalidateFetch } from '@platform/testing/web-revalidate/stub-web-revalidate-fetch';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME, NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import {
  AI_ASSISTANCE_MODE,
  HTTP_METHOD,
  HTTP_STATUS,
} from '@shinefold/config/constants';
import { POST_PUBLISHED_AT_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { writePostSummaryAgainAction } from './write-post-summary-again-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/env/env');

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { getContentDocument: vi.fn() },
    aiAssists: { countAiAssistsThisMonth: vi.fn() },
    settingsFeatures: { getAiAssistanceMode: vi.fn() },
  },
}));

const writeFaker = createMockFaker(8501);
const MOCK_CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const { aiAssistsPerMonth } = MOCK_CONTEXT.tenant.entitlements;
const MOCK_FUTURE = writeFaker.date.future().toISOString();
const MOCK_FAILURE = new Error(writeFaker.lorem.words(3));
const REGENERATE_URL = new URL(POST_SUMMARY_REGENERATE_PATH, MOCK_WEB_APP_URL);
const { getContentDocument } = vi.mocked(queries.contentDocuments);
const { countAiAssistsThisMonth } = vi.mocked(queries.aiAssists);
const { getAiAssistanceMode } = vi.mocked(queries.settingsFeatures);
const fetchMock = vi.fn<typeof fetch>();

const storePublished = (published = mockPostDocument()) =>
  getContentDocument.mockImplementation(async (_tenantId, _id, copy) =>
    copy === CONTENT_COPY.PUBLISHED
      ? mockStoredContentDocument({ document: published })
      : undefined,
  );

const answerWith = (status: number) =>
  fetchMock.mockResolvedValueOnce(new Response(null, { status }));

const writeAgain = (tenantId = MOCK_TENANT_ID) =>
  writePostSummaryAgainAction(tenantId, MOCK_CONTENT_DOCUMENT_ID);

describe(writePostSummaryAgainAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    getAiAssistanceMode.mockResolvedValue(AI_ASSISTANCE_MODE.ON_REQUEST);
    countAiAssistsThisMonth.mockResolvedValue(0);
    storePublished();
    stubWebRevalidateFetch(fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('asks the web app for a new summary of the live post', async () => {
    await expect(writeAgain()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      REGENERATE_URL,
      expect.objectContaining({
        method: HTTP_METHOD.POST,
        headers: expect.objectContaining({
          Authorization: `Bearer ${MOCK_REVALIDATE_SECRET}`,
        }),
        body: JSON.stringify({
          tenantId: MOCK_TENANT_ID,
          postId: MOCK_CONTENT_DOCUMENT_ID,
        }),
      }),
    );
  });

  it.each([
    {
      case: 'has no published copy',
      stored: () => getContentDocument.mockResolvedValue(undefined),
    },
    {
      case: 'is scheduled ahead',
      stored: () =>
        storePublished({
          ...mockPostDocument(),
          [POST_PUBLISHED_AT_FIELD]: MOCK_FUTURE,
        }),
    },
  ])('refuses a post that $case', async ({ stored }) => {
    stored();

    await expect(writeAgain()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: POST_SUMMARY_REFUSAL.NOT_LIVE,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses while AI assistance is off, without calling the web app', async () => {
    getAiAssistanceMode.mockResolvedValue(AI_ASSISTANCE_MODE.OFF);

    await expect(writeAgain()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: POST_SUMMARY_REFUSAL.AI_OFF,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses once the month’s allowance is used, without calling the web app', async () => {
    countAiAssistsThisMonth.mockResolvedValue(aiAssistsPerMonth);

    await expect(writeAgain()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: POST_SUMMARY_REFUSAL.ALLOWANCE_USED,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses with the allowance reason when the web app refuses the last claim', async () => {
    countAiAssistsThisMonth
      .mockResolvedValueOnce(0)
      .mockResolvedValueOnce(aiAssistsPerMonth);
    answerWith(HTTP_STATUS.FORBIDDEN);

    await expect(writeAgain()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: POST_SUMMARY_REFUSAL.ALLOWANCE_USED,
    });
    expect(logger.error).not.toHaveBeenCalled();
  });

  it.each([HTTP_STATUS.UNPROCESSABLE_ENTITY, HTTP_STATUS.FORBIDDEN])(
    'logs and fails when the web app answers %i with summaries left',
    async (status) => {
      answerWith(status);

      await expect(writeAgain()).resolves.toEqual({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
      });
      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        CONTENT_EDITOR_LOG.POST_SUMMARY_WRITE_FAILED,
        {
          tenantId: MOCK_TENANT_ID,
          postId: MOCK_CONTENT_DOCUMENT_ID,
          responseStatus: status,
        },
      );
    },
  );

  it('logs and fails when the request does not come back', async () => {
    fetchMock.mockRejectedValueOnce(MOCK_FAILURE);

    await expect(writeAgain()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_EDITOR_LOG.POST_SUMMARY_WRITE_FAILED,
      expect.objectContaining({ errorName: MOCK_FAILURE.name }),
    );
  });

  it('logs and fails without calling when the web app is not configured', async () => {
    mockedEnv.WEB_APP_URL = undefined;

    await expect(writeAgain()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_EDITOR_LOG.POST_SUMMARY_WRITE_SKIPPED,
      { tenantId: MOCK_TENANT_ID, postId: MOCK_CONTENT_DOCUMENT_ID },
    );
  });

  it('refuses on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({ deprovisionedAt: MOCK_ARCHIVED_AT }),
      ),
    );

    await expect(writeAgain()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: POST_SUMMARY_REFUSAL.ARCHIVED,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses a malformed site id before the content gate', async () => {
    await expect(writeAgain(writeFaker.lorem.word())).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: POST_SUMMARY_REFUSAL.NOT_FOUND,
    });
    expect(requireContentEditor).not.toHaveBeenCalled();
  });

  it('404s whoever the content gate turns away, before calling', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(writeAgain()).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
