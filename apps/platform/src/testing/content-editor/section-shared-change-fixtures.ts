import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import {
  MOCK_SECTION_DOCUMENT,
  MOCK_SECTION_ID,
  MOCK_SECTION_TITLE,
} from '@platform/testing/content-editor/publish-set-fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TContentDocumentListRow } from '@shinefold/db/queries/content-documents';

export const mockSectionSharedChangeRefusal = ({
  id,
  type,
  title,
}: Pick<TContentDocumentListRow, 'id' | 'type' | 'title'>) => ({
  outcome: ACTION_OUTCOME.REFUSED,
  reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
  sharedChanges: [
    {
      id: MOCK_SECTION_ID,
      type: MOCK_SECTION_DOCUMENT._type,
      title: MOCK_SECTION_TITLE,
      pages: [{ id, type, title }],
    },
  ],
});
