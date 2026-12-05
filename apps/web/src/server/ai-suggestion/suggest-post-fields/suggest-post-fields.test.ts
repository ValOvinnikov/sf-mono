import {
  AI_ASSIST_FIELD,
  AI_ASSISTANCE_MODE,
  HTTP_STATUS,
  SEO_META_TITLE_MAX_LENGTH,
} from '@shinefold/config/constants';
import { AI_SUGGESTION_LOG } from '@web/constants/ai-suggestion';
import { readSuggestionSource } from '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-source';
import { writeFieldSuggestions } from '@web/server/ai-suggestion/write-field-suggestions/write-field-suggestions';
import { mockAiAssistsClaim } from '@web/testing/server/ai-assists/fixtures';
import {
  MOCK_SUGGESTION_API_KEY,
  MOCK_SUGGESTION_TEXT_FIELDS,
  mockShortText,
  mockSuggestionRequest,
  mockSuggestionSource,
  mockTextLongerThan,
} from '@web/testing/server/ai-suggestion/fixtures';
import { MOCK_ERROR } from '@web/testing/shared/error/fixtures';
import {
  MOCK_TENANT_ID,
  MOCK_TENANT_STORE_CONTEXT,
} from '@web/testing/shared/tenant/fixtures';
import { logger } from '@web/utils/logger/logger';
import { fromEntries } from 'remeda';

import { suggestPostFields } from './suggest-post-fields';

const { getAiAssistanceModeMock, claimAiAssistsMock, releaseAiAssistsMock } =
  vi.hoisted(() => ({
    getAiAssistanceModeMock: vi.fn(),
    claimAiAssistsMock: vi.fn(),
    releaseAiAssistsMock: vi.fn(),
  }));

vi.mock('@shinefold/db', () => ({
  queries: {
    settingsFeatures: { getAiAssistanceMode: getAiAssistanceModeMock },
    aiAssists: {
      claimAiAssists: claimAiAssistsMock,
      releaseAiAssists: releaseAiAssistsMock,
    },
  },
}));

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

const MOCK_REQUEST = mockSuggestionRequest();
const MOCK_SOURCE = mockSuggestionSource();
const MOCK_WRITE_CONTEXT = {
  tenant: MOCK_TENANT_STORE_CONTEXT,
  tenantId: MOCK_TENANT_ID,
  isActive: true,
};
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
    getAiAssistanceModeMock.mockResolvedValue(AI_ASSISTANCE_MODE.ON_REQUEST);
    claimAiAssistsMock.mockResolvedValue(MOCK_CLAIM);
    releaseAiAssistsMock.mockResolvedValue(undefined);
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

    const result = await suggest(
      mockSuggestionRequest({
        fields: [AI_ASSIST_FIELD.TOPIC, AI_ASSIST_FIELD.TAGS],
      }),
    );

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
      assists: 2,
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

  it('makes no model call and takes no assists when too few are left', async () => {
    claimAiAssistsMock.mockResolvedValue(null);

    const result = await suggest();

    expect(result).toMatchObject({
      isSuggested: false,
      status: HTTP_STATUS.FORBIDDEN,
    });
    expect(readSuggestionSource).not.toHaveBeenCalled();
    expect(releaseAiAssistsMock).not.toHaveBeenCalled();
    expectNoModelCall();
  });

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
      AI_SUGGESTION_LOG.MODE_LOOKUP_FAILED,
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
});
