import {
  POST_PUBLICATION,
  POST_SUMMARY_LOG,
} from '@platform/constants/post-summary';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_POST_EDITOR_CONTEXT } from '@platform/testing/content-editor/post-summary-db';
import { mockGeneratedPostTakeaways } from '@platform/testing/content-editor/post-takeaways-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { AI_ASSISTANCE_MODE } from '@shinefold/config/constants';
import {
  POST_PUBLISHED_AT_FIELD,
  POST_TAKEAWAYS_FIELD,
} from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument, TPostTakeaways } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { buildTestPostTakeaways } from '@shinefold/db/testing/content-documents/post-fixtures';
import { countBlockWords } from '@shinefold/utils/portable-text';

import { readPostSummaryAction } from './read-post-summary-action';

vi.mock('@platform/server/auth/require-content-editor');

vi.mock('@shinefold/db', async () =>
  (
    await import('@platform/testing/content-editor/post-summary-db')
  ).mockPostSummaryDb(),
);

const readFaker = createMockFaker(85001);
const MOCK_USED = 3;
const { aiAssistsPerMonth } = MOCK_POST_EDITOR_CONTEXT.tenant.entitlements;
const MOCK_TAKEAWAYS = buildTestPostTakeaways();
const MOCK_GENERATED = mockGeneratedPostTakeaways();
const MOCK_PAST = readFaker.date.past().toISOString();
const MOCK_FUTURE = readFaker.date.future().toISOString();
const { getContentDocument } = vi.mocked(queries.contentDocuments);
const { countAiAssistsThisMonth } = vi.mocked(queries.aiAssists);
const { getAiAssistanceMode } = vi.mocked(queries.settingsFeatures);

const post = (fields: Partial<TContentDocument> = {}) =>
  mockStoredContentDocument({ document: { ...mockPostDocument(), ...fields } });

const storeCopies = (copies: Partial<Record<TContentCopy, TContentDocument>>) =>
  getContentDocument.mockImplementation(async (_tenantId, _id, copy) => {
    const document = copies[copy];
    return document && post(document);
  });

const withTakeaways = (takeaways: TPostTakeaways): TContentDocument => ({
  ...mockPostDocument(),
  [POST_TAKEAWAYS_FIELD]: takeaways,
});

const read = () =>
  readPostSummaryAction(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID);

const readStored = (
  copies: Partial<Record<TContentCopy, TContentDocument>>,
) => {
  storeCopies(copies);
  return read();
};

describe(readPostSummaryAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_POST_EDITOR_CONTEXT);
    getAiAssistanceMode.mockResolvedValue(AI_ASSISTANCE_MODE.ON_REQUEST);
    countAiAssistsThisMonth.mockResolvedValue(MOCK_USED);
    storeCopies({ [CONTENT_COPY.DRAFT]: mockPostDocument() });
  });

  it('reads a summary written by hand, its words and what is left this month', async () => {
    storeCopies({ [CONTENT_COPY.DRAFT]: withTakeaways(MOCK_TAKEAWAYS) });

    await expect(read()).resolves.toEqual({
      summary: MOCK_TAKEAWAYS.summary,
      wordCount: countBlockWords(MOCK_TAKEAWAYS.summary ?? []),
      isToReview: false,
      publication: POST_PUBLICATION.UNPUBLISHED,
      allowance: {
        left: aiAssistsPerMonth - MOCK_USED,
        total: aiAssistsPerMonth,
      },
      isAiOff: false,
      isAiAutomatic: false,
    });
  });

  it('says AI assistance is off when the site turned it off', async () => {
    getAiAssistanceMode.mockResolvedValueOnce(AI_ASSISTANCE_MODE.OFF);

    await expect(read()).resolves.toEqual(
      expect.objectContaining({ isAiOff: true }),
    );
    expect(getAiAssistanceMode).toHaveBeenCalledWith(MOCK_TENANT_ID);
  });

  it('says AI assistance is automatic when the site chose Automatic', async () => {
    getAiAssistanceMode.mockResolvedValueOnce(AI_ASSISTANCE_MODE.AUTOMATIC);

    await expect(read()).resolves.toEqual(
      expect.objectContaining({ isAiOff: false, isAiAutomatic: true }),
    );
  });

  it.each([
    {
      case: 'a written summary not yet published',
      published: MOCK_TAKEAWAYS,
      expected: true,
    },
    {
      case: 'the published summary',
      published: MOCK_GENERATED,
      expected: false,
    },
  ])('says $case is to review: $expected', async ({ published, expected }) => {
    const result = await readStored({
      [CONTENT_COPY.DRAFT]: withTakeaways(MOCK_GENERATED),
      [CONTENT_COPY.PUBLISHED]: withTakeaways(published),
    });

    expect(result?.isToReview).toBe(expected);
  });

  it.each([
    {
      case: 'dated ahead',
      publishedAt: MOCK_FUTURE,
      expected: POST_PUBLICATION.SCHEDULED,
    },
    {
      case: 'dated in the past',
      publishedAt: MOCK_PAST,
      expected: POST_PUBLICATION.LIVE,
    },
    {
      case: 'undated',
      publishedAt: undefined,
      expected: POST_PUBLICATION.LIVE,
    },
  ])(
    'reads a published post $case as $expected',
    async ({ publishedAt, expected }) => {
      const result = await readStored({
        [CONTENT_COPY.DRAFT]: mockPostDocument(),
        [CONTENT_COPY.PUBLISHED]: {
          ...mockPostDocument(),
          [POST_PUBLISHED_AT_FIELD]: publishedAt,
        },
      });

      expect(result?.publication).toBe(expected);
    },
  );

  it('never counts fewer than none left', async () => {
    countAiAssistsThisMonth.mockResolvedValueOnce(aiAssistsPerMonth + 1);

    const result = await read();

    expect(result?.allowance.left).toBe(0);
  });

  it('404s whoever the content gate turns away, before reading', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(read()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
    expect(getContentDocument).not.toHaveBeenCalled();
  });

  it('logs a failed read and returns nothing', async () => {
    getContentDocument.mockRejectedValueOnce(new Error());

    await expect(read()).resolves.toBeUndefined();
    expect(logger.error).toHaveBeenCalledWith(
      POST_SUMMARY_LOG.READ_FAILED,
      expect.objectContaining({ postId: MOCK_CONTENT_DOCUMENT_ID }),
    );
  });
});
