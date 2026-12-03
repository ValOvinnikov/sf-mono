import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import { MOCK_DRAFT_NOT_FOUND } from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_NEXT_CONTENT_REVISION,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_MODULE_ID,
  mockCtaModuleDocument,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { loadContentDocumentAction } from './load-content-document-action';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  findContentEditor: vi.fn(),
}));

vi.mock('@platform/server/content-editor/load-referenced-documents', () => ({
  loadReferencedDocuments: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      listContentDocumentRows: vi.fn(),
    },
  },
}));

const MOCK_MODULE = mockCtaModuleDocument();
const { getContentDocument, listContentDocumentRows } = vi.mocked(
  queries.contentDocuments,
);

const load = (section: string = CONTENT_SECTION.PAGES) =>
  loadContentDocumentAction(MOCK_TENANT_ID, section, MOCK_MODULE_ID);

describe(loadContentDocumentAction, () => {
  beforeEach(() => {
    vi.mocked(findContentEditor).mockResolvedValue(
      mockMembershipContext(mockReadyTenant({ id: MOCK_TENANT_ID })),
    );
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({
        document: MOCK_MODULE,
        revision: MOCK_NEXT_CONTENT_REVISION,
      }),
    );
    listContentDocumentRows.mockResolvedValue([
      mockContentListRow({
        id: MOCK_MODULE_ID,
        type: MOCK_CTA_MODULE_TYPE,
        hasDraft: true,
        hasPublished: true,
      }),
    ]);
    vi.mocked(loadReferencedDocuments).mockResolvedValue({});
  });

  it('loads a section’s current copy, its revision and its status', async () => {
    await expect(load()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      loaded: {
        document: MOCK_MODULE,
        revision: MOCK_NEXT_CONTENT_REVISION,
        status: CONTENT_DOCUMENT_STATUS.CHANGED,
      },
      referencedDocuments: {},
    });
    expect(getContentDocument).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_MODULE_ID,
      CONTENT_COPY.DRAFT,
    );
  });

  describe('outside the types a section edits in place', () => {
    beforeEach(() => {
      listContentDocumentRows.mockResolvedValueOnce([]);
    });

    it('refuses a document of another type', async () => {
      getContentDocument.mockResolvedValueOnce(
        mockStoredContentDocument({ document: mockLinkDocument() }),
      );

      await expect(load()).resolves.toEqual(MOCK_DRAFT_NOT_FOUND);
    });

    it('refuses a section that edits nothing in place', async () => {
      await expect(load(CONTENT_SECTION.LINKS)).resolves.toEqual(
        MOCK_DRAFT_NOT_FOUND,
      );
    });
  });

  it('refuses someone no longer allowed to edit', async () => {
    vi.mocked(findContentEditor).mockResolvedValueOnce(undefined);

    await expect(load()).resolves.toEqual(MOCK_DRAFT_NOT_FOUND);
    expect(getContentDocument).not.toHaveBeenCalled();
  });
});
