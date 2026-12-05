import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { POST_SUMMARY_LOG } from '@platform/constants/post-summary';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_DISCARDED_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockSummaryOverBlockLimit,
  mockSummaryOverWordLimit,
} from '@platform/testing/content-editor/post-summary-fixtures';
import {
  MOCK_SUMMARY_GENERATED_AT,
  MOCK_SUMMARY_MODEL,
  mockGeneratedPostTakeaways,
} from '@platform/testing/content-editor/post-takeaways-fixtures';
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
import { errorResult, okResult } from '@shinefold/utils';

import { savePostSummaryAction } from './save-post-summary-action';
import { settleSavedDraft } from './settle-saved-draft';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('./settle-saved-draft');

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      saveContentDocumentDraft: vi.fn(),
    },
  },
}));

const MOCK_CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_SUMMARY = [mockTextBlock()] as TPostSummary;
const MOCK_SAVED_AT = new Date(MOCK_SUMMARY_GENERATED_AT);
const { getContentDocument, saveContentDocumentDraft } = vi.mocked(
  queries.contentDocuments,
);

const save = (summary: unknown = MOCK_SUMMARY) =>
  savePostSummaryAction(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID, {
    summary: summary as TPostSummary,
    revision: MOCK_CONTENT_REVISION,
  });

const savedTakeaways = () =>
  saveContentDocumentDraft.mock.calls[0]?.[1][POST_TAKEAWAYS_FIELD];

describe(savePostSummaryAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: mockPostDocument() }),
    );
    saveContentDocumentDraft.mockResolvedValue(
      okResult({ revision: MOCK_NEXT_CONTENT_REVISION }),
    );
  });

  it('saves the summary into the draft at the editor’s revision', async () => {
    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: MOCK_NEXT_CONTENT_REVISION,
    });
    expect(saveContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      expect.objectContaining({
        [POST_TAKEAWAYS_FIELD]: expect.objectContaining({
          summary: MOCK_SUMMARY,
        }),
      }),
      MOCK_CONTENT_REVISION,
      MOCK_CONTEXT.membership.userId,
    );
  });

  it('answers with the revision left once a draft matching the live post is discarded', async () => {
    vi.mocked(settleSavedDraft).mockResolvedValueOnce({
      revision: MOCK_DISCARDED_REVISION,
      matchesPublished: true,
    });

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: MOCK_DISCARDED_REVISION,
    });
  });

  it('refuses as changed elsewhere when another save moved the revision', async () => {
    saveContentDocumentDraft.mockResolvedValueOnce(
      errorResult({
        revision: MOCK_NEXT_CONTENT_REVISION,
        updatedAt: MOCK_SAVED_AT,
        updatedByName: undefined,
      }),
    );

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
      values: {
        revision: MOCK_NEXT_CONTENT_REVISION,
        savedAt: MOCK_SAVED_AT.getTime(),
      },
    });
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

    expect(savedTakeaways()).toEqual(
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
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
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
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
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
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('404s whoever the content gate turns away, before writing', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(save()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('refuses a post that has left the live documents, and logs it', async () => {
    saveContentDocumentDraft.mockResolvedValueOnce(errorResult(undefined));

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.NOT_FOUND,
    });
    expect(logger.warn).toHaveBeenCalledWith(
      POST_SUMMARY_LOG.SAVE_REFUSED,
      expect.objectContaining({ postId: MOCK_CONTENT_DOCUMENT_ID }),
    );
  });

  it.each([
    { case: 'no draft', stored: undefined },
    {
      case: 'a document that is not a post',
      stored: mockStoredContentDocument({
        document: mockLandingPageDocument(),
      }),
    },
  ])('refuses $case as not found, without writing', async ({ stored }) => {
    getContentDocument.mockResolvedValueOnce(stored);

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.NOT_FOUND,
    });
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledWith(
      POST_SUMMARY_LOG.SAVE_REFUSED,
      expect.objectContaining({ postId: MOCK_CONTENT_DOCUMENT_ID }),
    );
  });

  it('logs and reports a failed write', async () => {
    saveContentDocumentDraft.mockRejectedValueOnce(new Error());

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      POST_SUMMARY_LOG.SAVE_FAILED,
      expect.objectContaining({ postId: MOCK_CONTENT_DOCUMENT_ID }),
    );
  });
});
