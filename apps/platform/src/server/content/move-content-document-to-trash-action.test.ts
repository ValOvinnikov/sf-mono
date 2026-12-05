import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { DOCUMENT_IN_USE_ACTION } from '@platform/constants/content-revert';
import {
  CONTENT_TRASH_LOG,
  CONTENT_TRASH_REFUSAL,
} from '@platform/constants/content-trash';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  mockDocumentInUsePlace,
  mockDocumentInUseRefusal,
  mockHomePageDocument,
} from '@platform/testing/content-editor/document-in-use-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TYPE_NAME,
  mockLinkDocument,
  mockPersonDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_LANDING_TEMPLATE_TYPE,
  mockLandingPageDocument,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  MOCK_TRASH_NOT_FOUND,
  MOCK_TRASH_SERVER_ERROR,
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
import { logger } from '@platform/utils/logger/logger';
import { AUDIT_ACTION } from '@shinefold/config';
import {
  SANITY_WEBHOOK_OPERATION,
  ERROR_CODE,
} from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { MEMBERSHIP_ROLE, CONTENT_COPY } from '@shinefold/db/constants';
import { errorResult, okResult } from '@shinefold/utils';

import { findDocumentInUse } from './document-in-use/find-document-in-use';
import { isLastTemplateOfKind } from './is-last-template-of-kind';
import { moveContentDocumentToTrashAction } from './move-content-document-to-trash-action';
import { recordContentAuditEvent } from './record-content-audit-event';
import { revalidateContent } from './revalidate-content';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@platform/utils/env/env');
vi.mock('./record-content-audit-event');
vi.mock('./revalidate-content');
vi.mock('./document-in-use/find-document-in-use');
vi.mock('./is-last-template-of-kind');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      moveContentDocumentToTrash: vi.fn(),
    },
  },
}));

const MOCK_EDITOR_CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const { getContentDocument, moveContentDocumentToTrash } = vi.mocked(
  queries.contentDocuments,
);

const MOCK_LINK = mockLinkDocument();

const moveToTrash = (section: string = CONTENT_SECTION.LINKS) =>
  moveContentDocumentToTrashAction(
    MOCK_TENANT_ID,
    section,
    MOCK_CONTENT_DOCUMENT_ID,
  );

describe(moveContentDocumentToTrashAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_EDITOR_CONTEXT);
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: MOCK_LINK }),
    );
    moveContentDocumentToTrash.mockResolvedValue(
      okResult({ type: MOCK_LINK_TYPE_NAME, published: undefined }),
    );
    vi.mocked(findDocumentInUse).mockResolvedValue([]);
  });

  it('moves a draft to the trash in the editor’s name, telling no reader', async () => {
    const result = await moveToTrash();

    expect(getContentDocument).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.DRAFT,
    );
    expect(moveContentDocumentToTrash).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      MOCK_EDITOR_CONTEXT.membership.userId,
    );
    expect(revalidateContent).not.toHaveBeenCalled();
    expect(result).toEqual(MOCK_TRASH_SUCCESS);
  });

  it.each([
    { case: 'a draft', published: undefined, wasPublished: false },
    { case: 'a published document', published: MOCK_LINK, wasPublished: true },
  ])(
    'records moving $case to the trash in the audit log',
    async ({ published, wasPublished }) => {
      moveContentDocumentToTrash.mockResolvedValueOnce(
        okResult({ type: MOCK_LINK_TYPE_NAME, published }),
      );

      await moveToTrash();

      expect(recordContentAuditEvent).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        AUDIT_ACTION.CONTENT_TRASHED,
        {
          documentId: MOCK_CONTENT_DOCUMENT_ID,
          documentType: MOCK_LINK_TYPE_NAME,
          wasPublished,
        },
      );
    },
  );

  it('takes a published document off the site at once', async () => {
    moveContentDocumentToTrash.mockResolvedValueOnce(
      okResult({ type: MOCK_LINK_TYPE_NAME, published: MOCK_LINK }),
    );

    await moveToTrash();

    expect(revalidateContent).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      operation: SANITY_WEBHOOK_OPERATION.DELETE,
      before: MOCK_LINK,
      after: null,
    });
  });

  it.each([CONTENT_SECTION.SITE_DETAILS, CONTENT_SECTION.TRASH])(
    'refuses the %s section, which has no deletable documents',
    async (section) => {
      await expect(moveToTrash(section)).resolves.toEqual(MOCK_TRASH_NOT_FOUND);
      expect(requireContentEditor).not.toHaveBeenCalled();
    },
  );

  it.each([
    {
      case: 'a document of another section',
      entry: mockStoredContentDocument({ document: mockPersonDocument() }),
    },
    { case: 'a document that is gone', entry: undefined },
  ])('refuses $case', async ({ entry }) => {
    getContentDocument.mockResolvedValueOnce(entry);

    await expect(moveToTrash()).resolves.toEqual(MOCK_TRASH_NOT_FOUND);
    expect(moveContentDocumentToTrash).not.toHaveBeenCalled();
  });

  it('refuses a page that always exists without looking for its uses', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ document: mockHomePageDocument() }),
    );

    await expect(moveToTrash(CONTENT_SECTION.PAGES)).resolves.toEqual(
      mockTrashRefusal(CONTENT_TRASH_REFUSAL.PERMANENT),
    );
    expect(findDocumentInUse).not.toHaveBeenCalled();
    expect(moveContentDocumentToTrash).not.toHaveBeenCalled();
  });

  it('refuses an editor’s delete of a page without looking for its uses', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ document: mockLandingPageDocument() }),
    );

    await expect(moveToTrash(CONTENT_SECTION.PAGES)).resolves.toEqual(
      mockTrashRefusal(CONTENT_TRASH_REFUSAL.OWNER_ONLY),
    );
    expect(findDocumentInUse).not.toHaveBeenCalled();
    expect(moveContentDocumentToTrash).not.toHaveBeenCalled();
  });

  it('refuses the last template of its kind without looking for its uses', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockContentEditorContext(MEMBERSHIP_ROLE.OWNER),
    );
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({
        document: {
          _id: MOCK_CONTENT_DOCUMENT_ID,
          _type: MOCK_LANDING_TEMPLATE_TYPE,
        },
      }),
    );
    vi.mocked(isLastTemplateOfKind).mockResolvedValueOnce(true);

    await expect(moveToTrash(CONTENT_SECTION.TEMPLATES)).resolves.toEqual(
      mockTrashRefusal(CONTENT_TRASH_REFUSAL.LAST_TEMPLATE),
    );
    expect(isLastTemplateOfKind).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_LANDING_TEMPLATE_TYPE,
    );
    expect(findDocumentInUse).not.toHaveBeenCalled();
    expect(moveContentDocumentToTrash).not.toHaveBeenCalled();
  });

  it('refuses, listing where, while another document links to it', async () => {
    const places = [mockDocumentInUsePlace()];
    vi.mocked(findDocumentInUse).mockResolvedValueOnce(places);

    await expect(moveToTrash()).resolves.toEqual(
      mockDocumentInUseRefusal(places),
    );
    expect(findDocumentInUse).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      defaultLanguage: MOCK_EDITOR_CONTEXT.tenant.locale,
      documentId: MOCK_CONTENT_DOCUMENT_ID,
      action: DOCUMENT_IN_USE_ACTION.DELETE,
    });
    expect(moveContentDocumentToTrash).not.toHaveBeenCalled();
  });

  it('refuses a document already moved by someone else', async () => {
    moveContentDocumentToTrash.mockResolvedValueOnce(
      errorResult(ERROR_CODE.DB_NOT_FOUND),
    );

    await expect(moveToTrash()).resolves.toEqual(MOCK_TRASH_NOT_FOUND);
    expect(recordContentAuditEvent).not.toHaveBeenCalled();
  });

  it('refuses on an archived site without reading', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockContentEditorContext(MEMBERSHIP_ROLE.EDITOR, {
        deprovisionedAt: MOCK_ARCHIVED_AT,
      }),
    );

    await expect(moveToTrash()).resolves.toEqual(
      mockTrashRefusal(CONTENT_TRASH_REFUSAL.ARCHIVED),
    );
    expect(getContentDocument).not.toHaveBeenCalled();
  });

  it('logs and reports a move that throws', async () => {
    moveContentDocumentToTrash.mockRejectedValueOnce(new Error());

    await expect(moveToTrash()).resolves.toEqual(MOCK_TRASH_SERVER_ERROR);
    expect(recordContentAuditEvent).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledOnce();
    expect(vi.mocked(logger.error).mock.calls[0]?.[0]).toBe(
      CONTENT_TRASH_LOG.MOVE_FAILED,
    );
  });
});
