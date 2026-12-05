import {
  AI_SUGGEST_LOG,
  AI_SUGGEST_PATH,
  AI_SUGGEST_REFUSAL,
} from '@platform/constants/ai-assistance';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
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
import {
  ACTION_OUTCOME,
  LOCALE_ISO_CODES,
  NEXT_NAVIGATION_ERROR,
} from '@shinefold/config';
import {
  AI_ASSIST_FIELD,
  AI_ASSISTANCE_MODE,
  HTTP_METHOD,
  HTTP_STATUS,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';

import { suggestPostFieldsAction } from './suggest-post-fields-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/env/env');

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { getContentDocument: vi.fn() },
    aiAssists: { countAiAssistsThisMonth: vi.fn() },
    settingsFeatures: { getAiAssistanceMode: vi.fn() },
  },
}));

const suggestFaker = createMockFaker(8908);
const MOCK_CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const { aiAssistsPerMonth } = MOCK_CONTEXT.tenant.entitlements;
const MOCK_FIELDS = [AI_ASSIST_FIELD.META_TITLE, AI_ASSIST_FIELD.INTRODUCTION];
const MOCK_SUGGESTIONS = {
  [AI_ASSIST_FIELD.META_TITLE]: suggestFaker.lorem.words(4),
};
const MOCK_FAILURE = new Error(suggestFaker.lorem.words(3));
const SUGGEST_URL = new URL(AI_SUGGEST_PATH, MOCK_WEB_APP_URL);
const MOCK_LOG_CONTEXT = {
  tenantId: MOCK_TENANT_ID,
  postId: MOCK_CONTENT_DOCUMENT_ID,
};
const { countAiAssistsThisMonth } = vi.mocked(queries.aiAssists);
const { getAiAssistanceMode } = vi.mocked(queries.settingsFeatures);
const fetchMock = vi.fn<typeof fetch>();

const answerWith = (status: number, body: unknown = null) =>
  fetchMock.mockResolvedValueOnce(
    new Response(JSON.stringify(body), { status }),
  );

const suggest = (
  tenantId = MOCK_TENANT_ID,
  language: string = LOCALE_ISO_CODES.EN,
) =>
  suggestPostFieldsAction(
    tenantId,
    MOCK_CONTENT_DOCUMENT_ID,
    language,
    MOCK_FIELDS,
  );

describe(suggestPostFieldsAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    getAiAssistanceMode.mockResolvedValue(AI_ASSISTANCE_MODE.ON_REQUEST);
    countAiAssistsThisMonth.mockResolvedValue(0);
    stubWebRevalidateFetch(fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('asks the web app for every field at once and returns its suggestions', async () => {
    answerWith(HTTP_STATUS.OK, {
      ok: true,
      suggestions: MOCK_SUGGESTIONS,
      unfilled: [],
    });

    await expect(suggest()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      suggestions: MOCK_SUGGESTIONS,
    });
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      SUGGEST_URL,
      expect.objectContaining({
        method: HTTP_METHOD.POST,
        headers: expect.objectContaining({
          Authorization: `Bearer ${MOCK_REVALIDATE_SECRET}`,
        }),
        body: JSON.stringify({
          ...MOCK_LOG_CONTEXT,
          language: LOCALE_ISO_CODES.EN,
          fields: MOCK_FIELDS,
        }),
      }),
    );
  });

  it('refuses while AI assistance is off, without calling the web app', async () => {
    getAiAssistanceMode.mockResolvedValue(AI_ASSISTANCE_MODE.OFF);

    await expect(suggest()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: AI_SUGGEST_REFUSAL.AI_OFF,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses when fewer assists are left than fields asked for', async () => {
    countAiAssistsThisMonth.mockResolvedValue(aiAssistsPerMonth - 1);

    await expect(suggest()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: AI_SUGGEST_REFUSAL.ALLOWANCE_USED,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses with the allowance reason when the web app refuses the last claim', async () => {
    countAiAssistsThisMonth
      .mockResolvedValueOnce(0)
      .mockResolvedValueOnce(aiAssistsPerMonth);
    answerWith(HTTP_STATUS.FORBIDDEN);

    await expect(suggest()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: AI_SUGGEST_REFUSAL.ALLOWANCE_USED,
    });
    expect(logger.error).not.toHaveBeenCalled();
  });

  it.each([
    { case: 'refuses with assists left', status: HTTP_STATUS.FORBIDDEN },
    {
      case: 'could not write',
      status: HTTP_STATUS.UNPROCESSABLE_ENTITY,
    },
  ])('logs and fails when the web app $case', async ({ status }) => {
    answerWith(status);

    await expect(suggest()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      AI_SUGGEST_LOG.FAILED,
      {
        ...MOCK_LOG_CONTEXT,
        responseStatus: status,
      },
    );
  });

  it('logs and fails when the request does not come back', async () => {
    fetchMock.mockRejectedValueOnce(MOCK_FAILURE);

    await expect(suggest()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      AI_SUGGEST_LOG.FAILED,
      expect.objectContaining({ errorName: MOCK_FAILURE.name }),
    );
  });

  it('logs and fails without calling when the web app is not configured', async () => {
    mockedEnv.WEB_APP_URL = undefined;

    await expect(suggest()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      AI_SUGGEST_LOG.SKIPPED,
      MOCK_LOG_CONTEXT,
    );
  });

  it('refuses on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({ deprovisionedAt: MOCK_ARCHIVED_AT }),
      ),
    );

    await expect(suggest()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: AI_SUGGEST_REFUSAL.ARCHIVED,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    { case: 'site id', tenantId: suggestFaker.lorem.word() },
    { case: 'language code', language: suggestFaker.lorem.word() },
  ])(
    'refuses a malformed $case before the content gate',
    async ({ tenantId, language }) => {
      await expect(suggest(tenantId, language)).resolves.toEqual({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: AI_SUGGEST_REFUSAL.NOT_FOUND,
      });
      expect(requireContentEditor).not.toHaveBeenCalled();
    },
  );

  it('404s whoever the content gate turns away, before calling', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(suggest()).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
