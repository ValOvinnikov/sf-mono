import { CONTENT_TRASH_REFUSAL } from '@platform/constants/content-trash';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockLinkDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_TRASH_NOT_FOUND,
  MOCK_TRASH_SUCCESS,
  mockTrashRefusal,
} from '@platform/testing/content-editor/trash-fixtures';
import {
  mockContentEditorContext,
  mockEditorMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import {
  ERROR_CODE,
  SANITY_WEBHOOK_OPERATION,
} from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import { errorResult, okResult } from '@shinefold/utils';

import { restoreContentDocumentAction } from './restore-content-document-action';
import { revalidateContent } from './revalidate-content';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@platform/utils/env/env');
vi.mock('./revalidate-content');
vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { restoreContentDocument: vi.fn() } },
}));

const { restoreContentDocument } = vi.mocked(queries.contentDocuments);

const restore = () =>
  restoreContentDocumentAction(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID);

describe(restoreContentDocumentAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(
      mockEditorMembershipContext(mockReadyTenant({ id: MOCK_TENANT_ID })),
    );
    restoreContentDocument.mockResolvedValue(
      okResult({ published: undefined }),
    );
  });

  it('lets an editor restore a draft, telling no reader', async () => {
    const result = await restore();

    expect(restoreContentDocument).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
    );
    expect(revalidateContent).not.toHaveBeenCalled();
    expect(result).toEqual(MOCK_TRASH_SUCCESS);
  });

  it('puts a published document back on the site', async () => {
    const published = mockLinkDocument();
    restoreContentDocument.mockResolvedValueOnce(okResult({ published }));

    await restore();

    expect(revalidateContent).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      operation: SANITY_WEBHOOK_OPERATION.CREATE,
      before: null,
      after: published,
    });
  });

  it('refuses a document no longer in the trash', async () => {
    restoreContentDocument.mockResolvedValueOnce(
      errorResult(ERROR_CODE.DB_NOT_FOUND),
    );

    await expect(restore()).resolves.toEqual(MOCK_TRASH_NOT_FOUND);
  });

  it('refuses on an archived site without restoring', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockContentEditorContext(MEMBERSHIP_ROLE.EDITOR, {
        deprovisionedAt: MOCK_ARCHIVED_AT,
      }),
    );

    await expect(restore()).resolves.toEqual(
      mockTrashRefusal(CONTENT_TRASH_REFUSAL.ARCHIVED),
    );
    expect(restoreContentDocument).not.toHaveBeenCalled();
  });
});
