import {
  AI_SUGGEST_LOG,
  AI_SUGGEST_PATH,
  AI_SUGGEST_REFUSAL,
} from '@platform/constants/ai-assistance';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import { MOCK_POST_EDITOR_CONTEXT } from '@platform/testing/content-editor/post-summary-db';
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
vi.mock('@platform/server/content-editor/list-content-rows');
vi.mock('@platform/utils/env/env');

vi.mock('@shinefold/db', async () =>
  (
    await import('@platform/testing/content-editor/post-summary-db')
  ).mockPostSummaryDb(),
);

const suggestFaker = createMockFaker(8908);
const { aiAssistsPerMonth } = MOCK_POST_EDITOR_CONTEXT.tenant.entitlements;
const MOCK_FIELDS = [AI_ASSIST_FIELD.META_TITLE, AI_ASSIST_FIELD.INTRODUCTION];
const MOCK_SUGGESTIONS = {
  [AI_ASSIST_FIELD.META_TITLE]: suggestFaker.lorem.words(4),
};
const MOCK_FAILURE = new Error(suggestFaker.lorem.words(3));
const MOCK_TOPIC_ID = suggestFaker.string.uuid();
const MOCK_TAG_ID = suggestFaker.string.uuid();
const MOCK_UNKNOWN_TAG_ID = suggestFaker.string.uuid();
const MOCK_TERM_FIELDS = [AI_ASSIST_FIELD.TAGS, AI_ASSIST_FIELD.TOPIC];
const MOCK_IMAGE_KEY = suggestFaker.string.alphanumeric(12);
const MOCK_IMAGE_ALT_FIELDS = [AI_ASSIST_FIELD.IMAGE_ALT];
const MOCK_TERM_ROWS = [
  mockContentListRow({ id: MOCK_TOPIC_ID, type: 'blog_topic' }),
  mockContentListRow({ id: MOCK_TAG_ID, type: 'blog_tag' }),
];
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
  fields: Parameters<typeof suggestPostFieldsAction>[3] = MOCK_FIELDS,
  imageKey?: string,
) =>
  suggestPostFieldsAction(
    tenantId,
    MOCK_CONTENT_DOCUMENT_ID,
    language,
    fields,
    imageKey,
  );

const suggestTerms = () =>
  suggest(MOCK_TENANT_ID, LOCALE_ISO_CODES.EN, MOCK_TERM_FIELDS);

const suggestImageAlt = () =>
  suggest(
    MOCK_TENANT_ID,
    LOCALE_ISO_CODES.EN,
    MOCK_IMAGE_ALT_FIELDS,
    MOCK_IMAGE_KEY,
  );

describe(suggestPostFieldsAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_POST_EDITOR_CONTEXT);
    getAiAssistanceMode.mockResolvedValue(AI_ASSISTANCE_MODE.ON_REQUEST);
    countAiAssistsThisMonth.mockResolvedValue(0);
    stubWebRevalidateFetch(fetchMock);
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
      terms: [],
    });
    expect(listContentRows).not.toHaveBeenCalled();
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

  it.each([
    { answer: 'a description', alt: suggestFaker.lorem.sentence() },
    { answer: 'nothing for a decorative image', alt: null },
  ])(
    'asks for one image’s alt text by its key and returns $answer',
    async ({ alt }) => {
      const suggestions = { [AI_ASSIST_FIELD.IMAGE_ALT]: alt };
      answerWith(HTTP_STATUS.OK, { ok: true, suggestions, unfilled: [] });

      await expect(suggestImageAlt()).resolves.toEqual({
        outcome: ACTION_OUTCOME.SUCCESS,
        suggestions,
        terms: [],
      });
      expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
        SUGGEST_URL,
        expect.objectContaining({
          body: JSON.stringify({
            ...MOCK_LOG_CONTEXT,
            language: LOCALE_ISO_CODES.EN,
            fields: MOCK_IMAGE_ALT_FIELDS,
            imageKey: MOCK_IMAGE_KEY,
          }),
        }),
      );
    },
  );

  it('names the suggested topic and tags, keeping only ones the site still has', async () => {
    vi.mocked(listContentRows).mockResolvedValueOnce(MOCK_TERM_ROWS);
    answerWith(HTTP_STATUS.OK, {
      ok: true,
      suggestions: {
        [AI_ASSIST_FIELD.TOPIC]: MOCK_TOPIC_ID,
        [AI_ASSIST_FIELD.TAGS]: [MOCK_TAG_ID, MOCK_UNKNOWN_TAG_ID],
      },
      unfilled: [],
    });

    await expect(suggestTerms()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      suggestions: {
        [AI_ASSIST_FIELD.TOPIC]: MOCK_TOPIC_ID,
        [AI_ASSIST_FIELD.TAGS]: [MOCK_TAG_ID],
      },
      terms: [
        expect.objectContaining({ id: MOCK_TOPIC_ID }),
        expect.objectContaining({ id: MOCK_TAG_ID }),
      ],
    });
  });

  it.each([
    {
      dropped: 'a topic the site no longer has',
      rows: [],
      topic: MOCK_TOPIC_ID,
      tags: [],
    },
    {
      dropped: 'a topic and tags returned as the other kind of term',
      rows: MOCK_TERM_ROWS,
      topic: MOCK_TAG_ID,
      tags: [MOCK_TOPIC_ID],
    },
  ])('drops $dropped', async ({ rows, topic, tags }) => {
    vi.mocked(listContentRows).mockResolvedValueOnce(rows);
    answerWith(HTTP_STATUS.OK, {
      ok: true,
      suggestions: {
        [AI_ASSIST_FIELD.TOPIC]: topic,
        [AI_ASSIST_FIELD.TAGS]: tags,
      },
      unfilled: [],
    });

    await expect(suggestTerms()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      suggestions: {
        [AI_ASSIST_FIELD.TOPIC]: null,
        [AI_ASSIST_FIELD.TAGS]: [],
      },
      terms: [],
    });
  });

  it('refuses while AI assistance is off, without calling the web app', async () => {
    getAiAssistanceMode.mockResolvedValue(AI_ASSISTANCE_MODE.OFF);

    await expect(suggest()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: AI_SUGGEST_REFUSAL.AI_OFF,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  describe('with one assist left', () => {
    beforeEach(() => {
      countAiAssistsThisMonth.mockResolvedValue(aiAssistsPerMonth - 1);
    });

    it('refuses when fewer assists are left than fields asked for', async () => {
      await expect(suggest()).resolves.toEqual({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: AI_SUGGEST_REFUSAL.ALLOWANCE_USED,
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('counts the topic and tags as one assist when one is left', async () => {
      vi.mocked(listContentRows).mockResolvedValueOnce(MOCK_TERM_ROWS);
      answerWith(HTTP_STATUS.OK, {
        ok: true,
        suggestions: { [AI_ASSIST_FIELD.TAGS]: [MOCK_TAG_ID] },
        unfilled: [],
      });

      await expect(suggestTerms()).resolves.toMatchObject({
        outcome: ACTION_OUTCOME.SUCCESS,
      });
    });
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
