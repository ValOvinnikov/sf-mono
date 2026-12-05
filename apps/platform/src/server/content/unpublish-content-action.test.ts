import {
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import {
  CONTENT_REVERT_REFUSAL,
  DOCUMENT_IN_USE_ACTION,
} from '@platform/constants/content-revert';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  mockDocumentInUsePlace,
  mockDocumentInUseRefusal,
} from '@platform/testing/content-editor/document-in-use-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  mockLinkDocument,
  mockSiteDetailsDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME, AUDIT_ACTION } from '@shinefold/config';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';

import { findDocumentInUse } from './document-in-use/find-document-in-use';
import { recordContentAuditEvent } from './record-content-audit-event';
import { revalidateContent } from './revalidate-content';
import { unpublishContentAction } from './unpublish-content-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@platform/utils/env/env');
vi.mock('./record-content-audit-event');
vi.mock('./revalidate-content');
vi.mock('./document-in-use/find-document-in-use');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      unpublishContentDocument: vi.fn(),
    },
  },
}));

const MOCK_EDITOR_CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_PUBLISHED = mockLinkDocument();
const { getContentDocument, unpublishContentDocument } = vi.mocked(
  queries.contentDocuments,
);

const unpublish = (section: TEditableContentSection = CONTENT_SECTION.LINKS) =>
  unpublishContentAction(MOCK_TENANT_ID, section, MOCK_CONTENT_DOCUMENT_ID, {
    revision: MOCK_CONTENT_REVISION,
  });

describe(unpublishContentAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_EDITOR_CONTEXT);
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: MOCK_PUBLISHED }),
    );
    unpublishContentDocument.mockResolvedValue(
      okResult({
        published: MOCK_PUBLISHED,
        revision: MOCK_NEXT_CONTENT_REVISION,
      }),
    );
    vi.mocked(findDocumentInUse).mockResolvedValue([]);
  });

  it('refuses, listing where, while a published document links to it', async () => {
    const places = [mockDocumentInUsePlace()];
    vi.mocked(findDocumentInUse).mockResolvedValueOnce(places);

    await expect(unpublish()).resolves.toEqual(
      mockDocumentInUseRefusal(places),
    );
    expect(findDocumentInUse).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      defaultLanguage: MOCK_EDITOR_CONTEXT.tenant.locale,
      documentId: MOCK_CONTENT_DOCUMENT_ID,
      action: DOCUMENT_IN_USE_ACTION.UNPUBLISH,
    });
    expect(unpublishContentDocument).not.toHaveBeenCalled();
  });

  it('unpublishes as the editor at the revision the editor read', async () => {
    await expect(unpublish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: MOCK_NEXT_CONTENT_REVISION,
    });
    expect(unpublishContentDocument).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      MOCK_CONTENT_REVISION,
      MOCK_EDITOR_CONTEXT.membership.userId,
    );
  });

  it('tells the site the copy it removed is gone and records the unpublish', async () => {
    await unpublish();

    expect(revalidateContent).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      operation: SANITY_WEBHOOK_OPERATION.DELETE,
      before: MOCK_PUBLISHED,
      after: null,
    });
    expect(recordContentAuditEvent).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      AUDIT_ACTION.CONTENT_UNPUBLISHED,
      {
        documentId: MOCK_CONTENT_DOCUMENT_ID,
        documentType: MOCK_PUBLISHED._type,
      },
    );
  });

  it('tells the site nothing when nothing was unpublished', async () => {
    unpublishContentDocument.mockResolvedValueOnce(errorResult(undefined));

    await unpublish();

    expect(revalidateContent).not.toHaveBeenCalled();
    expect(recordContentAuditEvent).not.toHaveBeenCalled();
  });

  it('refuses a document that exists once, such as the site details', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ document: mockSiteDetailsDocument() }),
    );

    await expect(unpublish(CONTENT_SECTION.SITE_DETAILS)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_REVERT_REFUSAL.ALWAYS_PUBLISHED,
    });
    expect(unpublishContentDocument).not.toHaveBeenCalled();
  });

  it('logs a failed unpublish under its own event', async () => {
    const error = new Error();
    unpublishContentDocument.mockRejectedValueOnce(error);

    await unpublish();

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_EDITOR_LOG.UNPUBLISH_FAILED,
      {
        tenantId: MOCK_TENANT_ID,
        documentId: MOCK_CONTENT_DOCUMENT_ID,
        ...toLoggableError(error),
      },
    );
  });
});
