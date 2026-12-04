import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TITLE,
  mockLinkDocument,
  mockPersonDocument,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { LINK_TYPE } from '@shinefold/config/constants';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { resolveRichTextLinksAction } from './resolve-rich-text-links-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      listContentDocuments: vi.fn(),
    },
  },
}));

const MOCK_PERSON_ID = 'person-document';
const MOCK_CONTEXT = mockContentEditorContext();
const MOCK_LINK_TO_PAGE = mockLinkDocument({
  _id: MOCK_NEW_DOCUMENT_ID,
  internalReference: reference(MOCK_CONTENT_DOCUMENT_ID),
});

const { getContentDocument, listContentDocuments } = vi.mocked(
  queries.contentDocuments,
);

const storedById = (
  documents: Record<string, ReturnType<typeof mockLinkDocument>>,
) =>
  getContentDocument.mockImplementation(async (_tenantId, id) =>
    documents[id]
      ? mockStoredContentDocument({ document: documents[id] })
      : undefined,
  );

const resolve = (linkIds: string[]) =>
  resolveRichTextLinksAction({ tenantId: MOCK_TENANT_ID, linkIds });

describe(resolveRichTextLinksAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    listContentDocuments.mockResolvedValue([
      mockStoredContentDocument({ document: MOCK_LINK_TO_PAGE }),
    ]);
  });

  it('summarises a published link to a page that exists', async () => {
    storedById({
      [MOCK_NEW_DOCUMENT_ID]: MOCK_LINK_TO_PAGE,
      [MOCK_CONTENT_DOCUMENT_ID]: mockPostDocument(),
    });

    await expect(resolve([MOCK_NEW_DOCUMENT_ID])).resolves.toEqual({
      isLoaded: true,
      links: [
        expect.objectContaining({
          id: MOCK_NEW_DOCUMENT_ID,
          title: MOCK_LINK_TITLE,
          linkType: LINK_TYPE.INTERNAL,
          isPublished: true,
          isPageDeleted: false,
        }),
      ],
    });
  });

  it('flags a link whose page has no published copy', async () => {
    getContentDocument.mockImplementation(async (_tenantId, id, copy) => {
      if (id === MOCK_NEW_DOCUMENT_ID) {
        return mockStoredContentDocument({ document: MOCK_LINK_TO_PAGE });
      }
      return copy === CONTENT_COPY.DRAFT
        ? mockStoredContentDocument({ document: mockPostDocument() })
        : undefined;
    });

    await expect(resolve([MOCK_NEW_DOCUMENT_ID])).resolves.toEqual({
      isLoaded: true,
      links: [
        expect.objectContaining({
          page: expect.objectContaining({ isPublished: false }),
        }),
      ],
    });
  });

  it('flags a link whose page was deleted', async () => {
    storedById({ [MOCK_NEW_DOCUMENT_ID]: MOCK_LINK_TO_PAGE });

    await expect(resolve([MOCK_NEW_DOCUMENT_ID])).resolves.toEqual({
      isLoaded: true,
      links: [expect.objectContaining({ isPageDeleted: true })],
    });
  });

  it('leaves out an id that is missing or is not a link', async () => {
    storedById({ [MOCK_PERSON_ID]: mockPersonDocument() });

    await expect(
      resolve([MOCK_NEW_DOCUMENT_ID, MOCK_PERSON_ID]),
    ).resolves.toEqual({ isLoaded: true, links: [] });
  });

  it('reports the links as not loaded and logs it when reading fails', async () => {
    const error = new Error(MOCK_PERSON_ID);
    getContentDocument.mockRejectedValue(error);

    await expect(resolve([MOCK_NEW_DOCUMENT_ID])).resolves.toEqual({
      isLoaded: false,
    });
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_EDITOR_LOG.RICH_TEXT_LINKS_FAILED,
      expect.objectContaining({ tenantId: MOCK_CONTEXT.tenant.id }),
    );
  });
});
