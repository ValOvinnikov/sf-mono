import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { POST_SUMMARY_LOG } from '@platform/constants/post-summary';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_SUMMARY_GENERATED_AT,
  MOCK_SUMMARY_MODEL,
  mockGeneratedPostTakeaways,
  mockSummaryOverBlockLimit,
  mockSummaryOverWordLimit,
} from '@platform/testing/content-editor/post-summary-fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME, NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import {
  CONTENT_RULE,
  PORTABLE_TEXT_BLOCK_TYPE,
  POST_SUMMARY_MAX_BLOCKS,
  POST_SUMMARY_MAX_WORDS,
} from '@shinefold/config/constants';
import {
  POST_TAKEAWAYS_FIELD,
  POST_TAKEAWAYS_SUMMARY_FIELD,
} from '@shinefold/config/content-model';
import type { TPostSummary } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

import { savePostSummaryAction } from './save-post-summary-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      setPostSummaryDraft: vi.fn(),
    },
  },
}));

const MOCK_CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_SUMMARY = [mockTextBlock()] as TPostSummary;
const { getContentDocument, setPostSummaryDraft } = vi.mocked(
  queries.contentDocuments,
);

const save = (summary: unknown = MOCK_SUMMARY) =>
  savePostSummaryAction(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID, {
    summary: summary as TPostSummary,
  });

describe(savePostSummaryAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: mockPostDocument() }),
    );
    setPostSummaryDraft.mockResolvedValue(true);
  });

  it('writes a summary written by hand into the draft', async () => {
    await expect(save()).resolves.toEqual({ outcome: ACTION_OUTCOME.SUCCESS });
    expect(setPostSummaryDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      expect.objectContaining({ summary: MOCK_SUMMARY }),
    );
  });

  it('keeps when and by which model an edited summary was written', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({
        document: {
          ...mockPostDocument(),
          [POST_TAKEAWAYS_FIELD]: mockGeneratedPostTakeaways(),
        },
      }),
    );

    await save();

    expect(setPostSummaryDraft).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      expect.objectContaining({
        summary: MOCK_SUMMARY,
        generatedAt: MOCK_SUMMARY_GENERATED_AT,
        model: MOCK_SUMMARY_MODEL,
      }),
    );
  });

  it.each([
    {
      case: 'more words than allowed',
      summary: mockSummaryOverWordLimit(),
      reason: CONTENT_RULE.MAX_WORDS,
      limit: POST_SUMMARY_MAX_WORDS,
    },
    {
      case: 'more blocks than allowed',
      summary: mockSummaryOverBlockLimit(),
      reason: CONTENT_RULE.MAX,
      limit: POST_SUMMARY_MAX_BLOCKS,
    },
  ])('refuses a summary with $case', async ({ summary, reason, limit }) => {
    await expect(save(summary)).resolves.toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      fieldErrors: {
        [POST_TAKEAWAYS_SUMMARY_FIELD]: {
          reason,
          values: expect.objectContaining({ limit }),
        },
      },
    });
    expect(setPostSummaryDraft).not.toHaveBeenCalled();
  });

  it.each([
    { case: 'an empty summary', summary: [] },
    {
      case: 'a block of another kind',
      summary: [{ ...mockTextBlock(), _type: PORTABLE_TEXT_BLOCK_TYPE.CODE }],
    },
  ])('refuses $case as invalid', async ({ summary }) => {
    await expect(save(summary)).resolves.toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      fieldErrors: {},
    });
    expect(setPostSummaryDraft).not.toHaveBeenCalled();
  });

  it('refuses on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({ deprovisionedAt: MOCK_ARCHIVED_AT }),
      ),
    );

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
    });
    expect(setPostSummaryDraft).not.toHaveBeenCalled();
  });

  it('404s whoever the content gate turns away, before writing', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(save()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
    expect(setPostSummaryDraft).not.toHaveBeenCalled();
  });

  it('refuses a post the store will not write', async () => {
    setPostSummaryDraft.mockResolvedValueOnce(false);

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.NOT_FOUND,
    });
  });

  it('logs and reports a failed write', async () => {
    setPostSummaryDraft.mockRejectedValueOnce(new Error());

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      POST_SUMMARY_LOG.SAVE_FAILED,
      expect.objectContaining({ postId: MOCK_CONTENT_DOCUMENT_ID }),
    );
  });
});
