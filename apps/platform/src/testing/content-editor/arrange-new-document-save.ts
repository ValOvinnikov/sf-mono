import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import { queries } from '@shinefold/db';
import { okResult } from '@shinefold/utils';

export const arrangeNewDocumentSave = (context: TTenantMembershipContext) => {
  vi.spyOn(crypto, 'randomUUID').mockReturnValue(
    MOCK_NEW_DOCUMENT_ID as ReturnType<typeof crypto.randomUUID>,
  );
  vi.mocked(requireContentEditor).mockResolvedValue(context);
  vi.mocked(
    queries.contentDocuments.saveContentDocumentDraft,
  ).mockResolvedValue(okResult({ revision: 1 }));
};
