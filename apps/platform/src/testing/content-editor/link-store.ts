import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  mockLinkDocument,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { queries } from '@shinefold/db';
import { okResult } from '@shinefold/utils';

export const MOCK_LINK_EDITOR_CONTEXT = mockContentEditorContext();
export const MOCK_MALFORMED_ADDRESS = 'not a web address';

export const publishedLinks = (
  ...documents: ReturnType<typeof mockLinkDocument>[]
) =>
  vi
    .mocked(queries.contentDocuments.listContentDocuments)
    .mockResolvedValue(
      documents.map((document) => mockStoredContentDocument({ document })),
    );

export const arrangeLinkStore = () => {
  const {
    getContentDocument,
    saveContentDocumentDraft,
    publishContentDocument,
  } = vi.mocked(queries.contentDocuments);

  vi.spyOn(crypto, 'randomUUID').mockReturnValue(
    MOCK_NEW_DOCUMENT_ID as ReturnType<typeof crypto.randomUUID>,
  );
  vi.mocked(requireContentEditor).mockResolvedValue(MOCK_LINK_EDITOR_CONTEXT);
  getContentDocument.mockResolvedValue(
    mockStoredContentDocument({ document: mockPostDocument() }),
  );
  publishedLinks();
  saveContentDocumentDraft.mockResolvedValue(
    okResult({ revision: MOCK_CONTENT_REVISION }),
  );
  publishContentDocument.mockResolvedValue(
    okResult({
      id: MOCK_NEW_DOCUMENT_ID,
      revision: MOCK_NEXT_CONTENT_REVISION,
      before: undefined,
      after: mockLinkDocument(),
    }),
  );
};
