import type { TNewContentDocumentResult } from '@platform/server/content/content-document-action-input';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import type { TRevertContent } from '@platform/server/content/revert-content-result';
import type {
  TSaveContentDraft,
  TSaveContentDraftResult,
} from '@platform/server/content/save-content-draft-action';
import { MOCK_NEXT_CONTENT_REVISION } from '@platform/testing/content-editor/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';

export const savedAtNextRevision = async ({
  revision,
}: {
  revision: number;
}) => ({
  outcome: ACTION_OUTCOME.SUCCESS,
  revision: revision + 1,
});

export const mockDocumentCreated = (id: string) =>
  ({
    outcome: ACTION_OUTCOME.SUCCESS,
    id,
  }) as const satisfies TNewContentDocumentResult;

export const MOCK_DRAFT_SAVED = {
  outcome: ACTION_OUTCOME.SUCCESS,
  revision: MOCK_NEXT_CONTENT_REVISION,
  matchesPublished: false,
} as const satisfies TSaveContentDraftResult;

export const mockSaveContentDraft = () =>
  vi.fn<TSaveContentDraft>(async (attempt) => ({
    ...(await savedAtNextRevision(attempt)),
    matchesPublished: false,
  }));

export const mockPublishContent = () =>
  vi.fn<TPublishContent>(async (attempt) => ({
    ...(await savedAtNextRevision(attempt)),
    problems: [],
  }));

export const mockRevertContent = () =>
  vi.fn<TRevertContent>(savedAtNextRevision);
