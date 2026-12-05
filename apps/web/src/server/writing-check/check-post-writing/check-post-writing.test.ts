import { AI_ASSISTANCE_MODE, HTTP_STATUS } from '@shinefold/config/constants';
import { AI_ASSISTANCE_LOG } from '@web/constants/ai-assistance';
import {
  WRITING_CHECK_LOG,
  WRITING_CHECK_WORDS_PER_ASSIST,
} from '@web/constants/writing-check';
import { readWritingParagraphs } from '@web/server/writing-check/read-writing-paragraphs/read-writing-paragraphs';
import { writeWritingFixes } from '@web/server/writing-check/write-writing-fixes/write-writing-fixes';
import { mockAiAssistsClaim } from '@web/testing/server/ai-assists/fixtures';
import { MOCK_SUGGESTION_API_KEY } from '@web/testing/server/ai-suggestion/fixtures';
import {
  MOCK_WRITING_PHRASE,
  mockParagraphWithPhrase,
  mockWordsText,
  mockWritingCheckRequest,
  mockWritingFix,
  mockWritingParagraph,
  mockWritingSource,
} from '@web/testing/server/writing-check/fixtures';
import { MOCK_ERROR } from '@web/testing/shared/error/fixtures';
import {
  MOCK_TENANT_ID,
  mockTenantWriteContext,
} from '@web/testing/shared/tenant/fixtures';
import { logger } from '@web/utils/logger/logger';

import { checkPostWriting } from './check-post-writing';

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
  '@web/server/writing-check/read-writing-paragraphs/read-writing-paragraphs',
  async (importActual) => ({
    ...(await importActual()),
    readWritingParagraphs: vi.fn(),
  }),
);
vi.mock('@web/server/writing-check/write-writing-fixes/write-writing-fixes');

const MOCK_REQUEST = mockWritingCheckRequest();
const MOCK_PARAGRAPH = mockParagraphWithPhrase();
const MOCK_SOURCE = mockWritingSource({ paragraphs: [MOCK_PARAGRAPH] });
const MOCK_FIX = mockWritingFix({
  key: MOCK_PARAGRAPH.key,
  phrase: MOCK_WRITING_PHRASE,
});
const MOCK_CLAIM = mockAiAssistsClaim();
const MOCK_WRITE_CONTEXT = mockTenantWriteContext();
const MOCK_LOG_CONTEXT = {
  tenantId: MOCK_TENANT_ID,
  postId: MOCK_REQUEST.postId,
};

const check = () =>
  checkPostWriting(MOCK_REQUEST, MOCK_SUGGESTION_API_KEY, MOCK_WRITE_CONTEXT);

const expectNoModelCall = () => {
  expect(writeWritingFixes).not.toHaveBeenCalled();
};

describe(checkPostWriting, () => {
  beforeEach(() => {
    getAiAssistanceModeMock.mockResolvedValue(AI_ASSISTANCE_MODE.ON_REQUEST);
    claimAiAssistsMock.mockResolvedValue(MOCK_CLAIM);
    vi.mocked(readWritingParagraphs).mockResolvedValue(MOCK_SOURCE);
    vi.mocked(writeWritingFixes).mockResolvedValue([MOCK_FIX]);
  });

  it('returns a fix for each mistake with its phrase as it stands in the paragraph', async () => {
    const result = await check();

    expect(result).toEqual({ isChecked: true, fixes: [MOCK_FIX] });
    expect(writeWritingFixes).toHaveBeenCalledExactlyOnceWith(
      MOCK_SOURCE,
      MOCK_REQUEST.editorLanguage,
      MOCK_SUGGESTION_API_KEY,
    );
  });

  it('leaves out a fix whose phrase is not found once in its paragraph', async () => {
    vi.mocked(writeWritingFixes).mockResolvedValue([
      MOCK_FIX,
      mockWritingFix({ key: MOCK_PARAGRAPH.key }),
    ]);

    await expect(check()).resolves.toEqual({
      isChecked: true,
      fixes: [MOCK_FIX],
    });
  });

  it('returns an empty list for a post with nothing to fix and keeps its assists', async () => {
    vi.mocked(writeWritingFixes).mockResolvedValue([]);

    await expect(check()).resolves.toEqual({ isChecked: true, fixes: [] });
    expect(claimAiAssistsMock).toHaveBeenCalledWith(MOCK_TENANT_ID, 1);
    expect(releaseAiAssistsMock).not.toHaveBeenCalled();
  });

  it('claims one assist per 1,500 words before the call', async () => {
    vi.mocked(readWritingParagraphs).mockResolvedValue(
      mockWritingSource({
        paragraphs: [
          mockWritingParagraph({
            text: mockWordsText(WRITING_CHECK_WORDS_PER_ASSIST + 1),
          }),
          mockWritingParagraph({
            text: mockWordsText(WRITING_CHECK_WORDS_PER_ASSIST - 1),
          }),
        ],
      }),
    );

    await check();

    expect(claimAiAssistsMock).toHaveBeenCalledWith(MOCK_TENANT_ID, 2);
  });

  it('makes no model call and reads no post when the site has AI assistance off', async () => {
    getAiAssistanceModeMock.mockResolvedValue(AI_ASSISTANCE_MODE.OFF);

    const result = await check();

    expect(result).toMatchObject({
      isChecked: false,
      status: HTTP_STATUS.FORBIDDEN,
    });
    expect(readWritingParagraphs).not.toHaveBeenCalled();
    expect(claimAiAssistsMock).not.toHaveBeenCalled();
    expectNoModelCall();
  });

  it('makes no model call and takes no assists when too few are left', async () => {
    claimAiAssistsMock.mockResolvedValue(null);

    const result = await check();

    expect(result).toMatchObject({
      isChecked: false,
      status: HTTP_STATUS.FORBIDDEN,
    });
    expect(releaseAiAssistsMock).not.toHaveBeenCalled();
    expectNoModelCall();
  });

  it('gives every claimed assist back and logs when the model call fails', async () => {
    vi.mocked(writeWritingFixes).mockRejectedValue(MOCK_ERROR);

    const result = await check();

    expect(result).toMatchObject({
      isChecked: false,
      status: HTTP_STATUS.UNPROCESSABLE_ENTITY,
    });
    expect(releaseAiAssistsMock).toHaveBeenCalledWith(MOCK_CLAIM);
    expect(logger.warn).toHaveBeenCalledWith(WRITING_CHECK_LOG.CHECK_FAILED, {
      ...MOCK_LOG_CONTEXT,
      error: MOCK_ERROR,
    });
  });

  it('returns an empty list without a claim or a model call for a post with no text', async () => {
    vi.mocked(readWritingParagraphs).mockResolvedValue(
      mockWritingSource({ paragraphs: [] }),
    );

    await expect(check()).resolves.toEqual({ isChecked: true, fixes: [] });
    expect(claimAiAssistsMock).not.toHaveBeenCalled();
    expectNoModelCall();
  });

  it('answers 404 without a claim for a post that does not exist', async () => {
    vi.mocked(readWritingParagraphs).mockResolvedValue(undefined);

    const result = await check();

    expect(result).toMatchObject({
      isChecked: false,
      status: HTTP_STATUS.NOT_FOUND,
    });
    expect(claimAiAssistsMock).not.toHaveBeenCalled();
    expectNoModelCall();
  });

  it('logs and answers 500 without a claim when the post cannot be read', async () => {
    vi.mocked(readWritingParagraphs).mockRejectedValue(MOCK_ERROR);

    const result = await check();

    expect(result).toMatchObject({
      isChecked: false,
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      WRITING_CHECK_LOG.SOURCE_READ_FAILED,
      { ...MOCK_LOG_CONTEXT, error: MOCK_ERROR },
    );
    expect(claimAiAssistsMock).not.toHaveBeenCalled();
  });

  it('logs and answers 503 when the AI assistance setting cannot be read', async () => {
    getAiAssistanceModeMock.mockRejectedValue(MOCK_ERROR);

    const result = await check();

    expect(result).toMatchObject({
      isChecked: false,
      status: HTTP_STATUS.SERVICE_UNAVAILABLE,
    });
    expect(logger.error).toHaveBeenCalledWith(
      AI_ASSISTANCE_LOG.MODE_LOOKUP_FAILED,
      { ...MOCK_LOG_CONTEXT, error: MOCK_ERROR },
    );
    expect(readWritingParagraphs).not.toHaveBeenCalled();
  });
});
