import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { queries } from '@shinefold/db';

import { loadContentEditorDocument } from './load-content-editor-document';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      listContentDocumentRows: vi.fn(),
    },
  },
}));

const MOCK_DOCUMENT = mockLinkDocument();

const arrange = (rows: ReturnType<typeof mockContentListRow>[]) => {
  vi.mocked(queries.contentDocuments.getContentDocument).mockResolvedValueOnce(
    mockStoredContentDocument({ document: MOCK_DOCUMENT }),
  );
  vi.mocked(
    queries.contentDocuments.listContentDocumentRows,
  ).mockResolvedValueOnce(rows);
};

const load = () =>
  loadContentEditorDocument(
    MOCK_TENANT_ID,
    CONTENT_SECTION.LINKS,
    MOCK_CONTENT_DOCUMENT_ID,
  );

describe(loadContentEditorDocument, () => {
  it('opens the document with its revision and status', async () => {
    arrange([mockContentListRow({ hasDraft: true, hasPublished: true })]);

    await expect(load()).resolves.toEqual({
      document: MOCK_DOCUMENT,
      revision: MOCK_CONTENT_REVISION,
      status: CONTENT_DOCUMENT_STATUS.CHANGED,
    });
  });

  it('404s a document outside the section’s live documents', async () => {
    arrange([]);

    await expect(load()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });
});
