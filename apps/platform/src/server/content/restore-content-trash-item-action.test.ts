import {
  CONTENT_TRASH_ITEM_KIND,
  CONTENT_TRASH_REFUSAL,
  type TContentTrashItemKind,
} from '@platform/constants/content-trash';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TYPE_NAME,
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
import { AUDIT_ACTION } from '@shinefold/config';
import {
  ERROR_CODE,
  SANITY_WEBHOOK_OPERATION,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import { MOCK_CONTENT_ASSET_ID } from '@shinefold/db/testing/content-assets/fixtures';
import { errorResult, okResult } from '@shinefold/utils';

import { recordContentAuditEvent } from './record-content-audit-event';
import { restoreContentTrashItemAction } from './restore-content-trash-item-action';
import { revalidateContent } from './revalidate-content';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@platform/utils/env/env');
vi.mock('./record-content-audit-event');
vi.mock('./revalidate-content');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { restoreContentDocument: vi.fn() },
    contentAssets: { restoreContentAsset: vi.fn() },
  },
}));

const MOCK_UNKNOWN_TRASH_ITEM_KIND = createMockFaker(
  8799,
).lorem.word() as TContentTrashItemKind;
const { restoreContentDocument } = vi.mocked(queries.contentDocuments);
const { restoreContentAsset } = vi.mocked(queries.contentAssets);
const MOCK_LINK = mockLinkDocument();

const restoreDocument = () =>
  restoreContentTrashItemAction(
    MOCK_TENANT_ID,
    CONTENT_TRASH_ITEM_KIND.DOCUMENT,
    MOCK_CONTENT_DOCUMENT_ID,
  );

const restoreImage = () =>
  restoreContentTrashItemAction(
    MOCK_TENANT_ID,
    CONTENT_TRASH_ITEM_KIND.IMAGE,
    MOCK_CONTENT_ASSET_ID,
  );

describe(restoreContentTrashItemAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(
      mockEditorMembershipContext(mockReadyTenant({ id: MOCK_TENANT_ID })),
    );
    restoreContentDocument.mockResolvedValue(
      okResult({ type: MOCK_LINK_TYPE_NAME, published: undefined }),
    );
    restoreContentAsset.mockResolvedValue(true);
  });

  it('lets an editor restore a draft, telling no reader', async () => {
    const result = await restoreDocument();

    expect(restoreContentDocument).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
    );
    expect(revalidateContent).not.toHaveBeenCalled();
    expect(result).toEqual(MOCK_TRASH_SUCCESS);
  });

  it('puts a published document back on the site', async () => {
    restoreContentDocument.mockResolvedValueOnce(
      okResult({ type: MOCK_LINK_TYPE_NAME, published: MOCK_LINK }),
    );

    await restoreDocument();

    expect(revalidateContent).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      operation: SANITY_WEBHOOK_OPERATION.CREATE,
      before: null,
      after: MOCK_LINK,
    });
  });

  it('records the restore in the audit log', async () => {
    await restoreDocument();

    expect(recordContentAuditEvent).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      AUDIT_ACTION.CONTENT_RESTORED,
      {
        documentId: MOCK_CONTENT_DOCUMENT_ID,
        documentType: MOCK_LINK_TYPE_NAME,
      },
    );
  });

  it('refuses a document no longer in the trash', async () => {
    restoreContentDocument.mockResolvedValueOnce(
      errorResult(ERROR_CODE.DB_NOT_FOUND),
    );

    await expect(restoreDocument()).resolves.toEqual(MOCK_TRASH_NOT_FOUND);
    expect(recordContentAuditEvent).not.toHaveBeenCalled();
  });

  it('lets an editor put an image back in Media', async () => {
    const result = await restoreImage();

    expect(restoreContentAsset).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_ASSET_ID,
    );
    expect(restoreContentDocument).not.toHaveBeenCalled();
    expect(result).toEqual(MOCK_TRASH_SUCCESS);
  });

  it('records the image restore in the audit log', async () => {
    await restoreImage();

    expect(recordContentAuditEvent).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      AUDIT_ACTION.CONTENT_RESTORED,
      { assetId: MOCK_CONTENT_ASSET_ID },
    );
  });

  it('refuses an image no longer in the trash', async () => {
    restoreContentAsset.mockResolvedValueOnce(false);

    await expect(restoreImage()).resolves.toEqual(MOCK_TRASH_NOT_FOUND);
    expect(recordContentAuditEvent).not.toHaveBeenCalled();
  });

  it('refuses an unknown kind without restoring', async () => {
    const result = await restoreContentTrashItemAction(
      MOCK_TENANT_ID,
      MOCK_UNKNOWN_TRASH_ITEM_KIND,
      MOCK_CONTENT_DOCUMENT_ID,
    );

    expect(result).toEqual(MOCK_TRASH_NOT_FOUND);
    expect(restoreContentDocument).not.toHaveBeenCalled();
    expect(restoreContentAsset).not.toHaveBeenCalled();
  });

  it('refuses on an archived site without restoring', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockContentEditorContext(MEMBERSHIP_ROLE.EDITOR, {
        deprovisionedAt: MOCK_ARCHIVED_AT,
      }),
    );

    await expect(restoreImage()).resolves.toEqual(
      mockTrashRefusal(CONTENT_TRASH_REFUSAL.ARCHIVED),
    );
    expect(restoreContentAsset).not.toHaveBeenCalled();
  });
});
