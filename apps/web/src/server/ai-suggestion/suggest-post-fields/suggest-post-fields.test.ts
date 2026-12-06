import {
  AI_ASSIST_FIELD,
  AI_ASSISTANCE_MODE,
  HTTP_STATUS,
  SEO_META_TITLE_MAX_LENGTH,
} from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { AI_ASSISTANCE_LOG } from '@web/constants/ai-assistance';
import { AI_SUGGESTION_LOG } from '@web/constants/ai-suggestion';
import { readSuggestionSource } from '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-source';
import { writeFieldSuggestions } from '@web/server/ai-suggestion/write-field-suggestions/write-field-suggestions';
import { mockAiAssistsClaim } from '@web/testing/server/ai-assists/fixtures';
import {
  MOCK_SUGGESTION_API_KEY,
  MOCK_SUGGESTION_TEXT_FIELDS,
  mockAssetSuggestionRequest,
  mockShortText,
  mockSuggestionImage,
  mockSuggestionRequest,
  mockSuggestionSource,
  mockTextLongerThan,
} from '@web/testing/server/ai-suggestion/fixtures';
import { MOCK_ERROR } from '@web/testing/shared/error/fixtures';
import {
  MOCK_TENANT_ID,
  mockTenantWriteContext,
} from '@web/testing/shared/tenant/fixtures';
import { logger } from '@web/utils/logger/logger';
import { fromEntries } from 'remeda';

import { suggestPostFields } from './suggest-post-fields';

vi.mock(
  '@shinefold/db',
  () => import('@web/testing/server/ai-assistance/ai-assistance-db'),
);

vi.mock(
  '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-source',
);
vi.mock(
  '@web/server/ai-suggestion/write-field-suggestions/write-field-suggestions',
  async (importActual) => ({
    ...(await importActual()),
    writeFieldSuggestions: vi.fn(),
  }),
);

const { getAiAssistanceMode: getAiAssistanceModeMock } = vi.mocked(
  queries.settingsFeatures,
);
const {
  claimAiAssists: claimAiAssistsMock,
  releaseAiAssists: releaseAiAssistsMock,
} = vi.mocked(queries.aiAssists);

const MOCK_REQUEST = mockSuggestionRequest();
const MOCK_SOURCE = mockSuggestionSource();
const MOCK_ORGANISE_REQUEST = mockSuggestionRequest({
  fields: [AI_ASSIST_FIELD.TOPIC, AI_ASSIST_FIELD.TAGS],
});
const MOCK_WRITE_CONTEXT = mockTenantWriteContext();
const MOCK_CLAIM = mockAiAssistsClaim(MOCK_SUGGESTION_TEXT_FIELDS.length);
const MOCK_TEXTS = fromEntries(
  MOCK_SUGGESTION_TEXT_FIELDS.map((field) => [field, mockShortText()] as const),
);
const MOCK_LOG_CONTEXT = {
  tenantId: MOCK_TENANT_ID,
  postId: MOCK_REQUEST.postId,
};

const suggest = (request = MOCK_REQUEST) =>
  suggestPostFields(request, MOCK_SUGGESTION_API_KEY, MOCK_WRITE_CONTEXT);

const expectNoModelCall = () => {
  expect(writeFieldSuggestions).not.toHaveBeenCalled();
};

describe(suggestPostFields, () => {
  beforeEach(() => {
    claimAiAssistsMock.mockResolvedValue(MOCK_CLAIM);
    vi.mocked(readSuggestionSource).mockResolvedValue(MOCK_SOURCE);
    vi.mocked(writeFieldSuggestions).mockResolvedValue(MOCK_TEXTS);
  });

  it('returns a suggestion for every requested text field from one model call', async () => {
    const result = await suggest();

    expect(result).toEqual({
      isSuggested: true,
      suggestions: MOCK_TEXTS,
      unfilled: [],
    });
    expect(writeFieldSuggestions).toHaveBeenCalledExactlyOnceWith(
      MOCK_SUGGESTION_TEXT_FIELDS,
      MOCK_REQUEST.language,
      MOCK_SOURCE,
      MOCK_SUGGESTION_API_KEY,
    );
  });

  it('claims one assist per requested field before the call and keeps them all', async () => {
    await suggest();

    expect(claimAiAssistsMock).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_SUGGESTION_TEXT_FIELDS.length,
    );
    expect(releaseAiAssistsMock).not.toHaveBeenCalled();
  });

  it('gives back the assist of a field it could not fill', async () => {
    vi.mocked(writeFieldSuggestions).mockResolvedValue({
      ...MOCK_TEXTS,
      [AI_ASSIST_FIELD.META_TITLE]: mockTextLongerThan(
        SEO_META_TITLE_MAX_LENGTH,
      ),
    });

    const result = await suggest();

    expect(result).toMatchObject({
      isSuggested: true,
      unfilled: [AI_ASSIST_FIELD.META_TITLE],
    });
    expect(releaseAiAssistsMock).toHaveBeenCalledWith({
      ...MOCK_CLAIM,
      assists: 1,
    });
  });

  it('gives back the assist of a field the model answers without filling', async () => {
    vi.mocked(writeFieldSuggestions).mockResolvedValue({
      [AI_ASSIST_FIELD.TOPIC]: null,
      [AI_ASSIST_FIELD.TAGS]: [],
    });

    const result = await suggest(MOCK_ORGANISE_REQUEST);

    expect(result).toEqual({
      isSuggested: true,
      suggestions: {
        [AI_ASSIST_FIELD.TOPIC]: null,
        [AI_ASSIST_FIELD.TAGS]: [],
      },
      unfilled: [],
    });
    expect(releaseAiAssistsMock).toHaveBeenCalledWith({
      ...MOCK_CLAIM,
      assists: 1,
    });
  });

  it('makes no model call and reads no post when the site has AI assistance off', async () => {
    getAiAssistanceModeMock.mockResolvedValue(AI_ASSISTANCE_MODE.OFF);

    const result = await suggest();

    expect(result).toMatchObject({
      isSuggested: false,
      status: HTTP_STATUS.FORBIDDEN,
    });
    expect(readSuggestionSource).not.toHaveBeenCalled();
    expect(claimAiAssistsMock).not.toHaveBeenCalled();
    expectNoModelCall();
  });

  it.each([
    {
      case: 'text fields',
      request: MOCK_REQUEST,
      assists: MOCK_SUGGESTION_TEXT_FIELDS.length,
    },
    { case: 'a topic and tags', request: MOCK_ORGANISE_REQUEST, assists: 1 },
  ])(
    'makes no model call and takes no assists for $case when too few are left',
    async ({ request, assists }) => {
      claimAiAssistsMock.mockResolvedValue(null);

      const result = await suggest(request);

      expect(result).toMatchObject({
        isSuggested: false,
        status: HTTP_STATUS.FORBIDDEN,
      });
      expect(claimAiAssistsMock).toHaveBeenCalledWith(MOCK_TENANT_ID, assists);
      expect(readSuggestionSource).not.toHaveBeenCalled();
      expect(releaseAiAssistsMock).not.toHaveBeenCalled();
      expectNoModelCall();
    },
  );

  it('gives every claimed assist back when the model call fails', async () => {
    vi.mocked(writeFieldSuggestions).mockRejectedValue(MOCK_ERROR);

    const result = await suggest();

    expect(result).toMatchObject({
      isSuggested: false,
      status: HTTP_STATUS.UNPROCESSABLE_ENTITY,
    });
    expect(releaseAiAssistsMock).toHaveBeenCalledWith(MOCK_CLAIM);
    expect(logger.warn).toHaveBeenCalledWith(
      AI_SUGGESTION_LOG.GENERATION_FAILED,
      { ...MOCK_LOG_CONTEXT, error: MOCK_ERROR },
    );
  });

  it('gives every claimed assist back and answers 404 for a post that does not exist', async () => {
    vi.mocked(readSuggestionSource).mockResolvedValue(undefined);

    const result = await suggest();

    expect(result).toMatchObject({
      isSuggested: false,
      status: HTTP_STATUS.NOT_FOUND,
    });
    expect(releaseAiAssistsMock).toHaveBeenCalledWith(MOCK_CLAIM);
    expectNoModelCall();
  });

  it('gives every claimed assist back and logs when the post cannot be read', async () => {
    vi.mocked(readSuggestionSource).mockRejectedValue(MOCK_ERROR);

    const result = await suggest();

    expect(result).toMatchObject({
      isSuggested: false,
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    });
    expect(releaseAiAssistsMock).toHaveBeenCalledWith(MOCK_CLAIM);
    expect(logger.error).toHaveBeenCalledWith(
      AI_SUGGESTION_LOG.SOURCE_READ_FAILED,
      { ...MOCK_LOG_CONTEXT, error: MOCK_ERROR },
    );
  });

  it('logs and answers 503 when the AI assistance setting cannot be read', async () => {
    getAiAssistanceModeMock.mockRejectedValue(MOCK_ERROR);

    const result = await suggest();

    expect(result).toMatchObject({
      isSuggested: false,
      status: HTTP_STATUS.SERVICE_UNAVAILABLE,
    });
    expect(logger.error).toHaveBeenCalledWith(
      AI_ASSISTANCE_LOG.MODE_LOOKUP_FAILED,
      { ...MOCK_LOG_CONTEXT, error: MOCK_ERROR },
    );
    expect(claimAiAssistsMock).not.toHaveBeenCalled();
  });

  it('says no tag fits without a model call when the site has no tags', async () => {
    vi.mocked(readSuggestionSource).mockResolvedValue(
      mockSuggestionSource({ tags: [] }),
    );

    const result = await suggest(
      mockSuggestionRequest({ fields: [AI_ASSIST_FIELD.TAGS] }),
    );

    expect(result).toEqual({
      isSuggested: true,
      suggestions: { [AI_ASSIST_FIELD.TAGS]: [] },
      unfilled: [],
    });
    expectNoModelCall();
  });

  describe('for the alt text of an asset', () => {
    const MOCK_ASSET_REQUEST = mockAssetSuggestionRequest();
    const MOCK_ALT = mockShortText();

    it('claims one assist and keeps it for the alt text it writes', async () => {
      vi.mocked(readSuggestionSource).mockResolvedValue(
        mockSuggestionSource({ image: mockSuggestionImage() }),
      );
      vi.mocked(writeFieldSuggestions).mockResolvedValue({
        [AI_ASSIST_FIELD.IMAGE_ALT]: MOCK_ALT,
      });

      const result = await suggest(MOCK_ASSET_REQUEST);

      expect(result).toEqual({
        isSuggested: true,
        suggestions: { [AI_ASSIST_FIELD.IMAGE_ALT]: MOCK_ALT },
        unfilled: [],
      });
      expect(claimAiAssistsMock).toHaveBeenCalledWith(MOCK_TENANT_ID, 1);
      expect(releaseAiAssistsMock).not.toHaveBeenCalled();
    });

    it('gives the assist back and answers 404 for an asset of another tenant', async () => {
      vi.mocked(readSuggestionSource).mockResolvedValue(undefined);

      const result = await suggest(MOCK_ASSET_REQUEST);

      expect(result).toMatchObject({
        isSuggested: false,
        status: HTTP_STATUS.NOT_FOUND,
      });
      expect(releaseAiAssistsMock).toHaveBeenCalledWith(MOCK_CLAIM);
      expectNoModelCall();
    });

    it('refuses with the mode off and takes no assist', async () => {
      getAiAssistanceModeMock.mockResolvedValue(AI_ASSISTANCE_MODE.OFF);

      const result = await suggest(MOCK_ASSET_REQUEST);

      expect(result).toMatchObject({
        isSuggested: false,
        status: HTTP_STATUS.FORBIDDEN,
      });
      expect(claimAiAssistsMock).not.toHaveBeenCalled();
      expectNoModelCall();
    });

    it('refuses with no assists left and reads nothing', async () => {
      claimAiAssistsMock.mockResolvedValue(null);

      const result = await suggest(MOCK_ASSET_REQUEST);

      expect(result).toMatchObject({
        isSuggested: false,
        status: HTTP_STATUS.FORBIDDEN,
      });
      expect(readSuggestionSource).not.toHaveBeenCalled();
      expectNoModelCall();
    });
  });
});
