import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  mockAutomaticRedirectDocument,
  mockRedirectDocument,
} from '@platform/testing/content-editor/redirect-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { isStoredAutomaticRedirect } from './stored-automatic-redirect';

vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { getContentDocument: vi.fn() } },
}));

const { getContentDocument } = vi.mocked(queries.contentDocuments);

const arrangeCopies = (draft = mockRedirectDocument(), published = draft) => {
  getContentDocument.mockImplementation(async (_tenantId, _id, copy) =>
    mockStoredContentDocument({
      document: copy === CONTENT_COPY.DRAFT ? draft : published,
    }),
  );
};

const isAutomatic = (section: string = CONTENT_SECTION.REDIRECTS) =>
  isStoredAutomaticRedirect(MOCK_TENANT_ID, section, MOCK_CONTENT_DOCUMENT_ID);

describe(isStoredAutomaticRedirect, () => {
  describe('for a redirect someone added', () => {
    beforeEach(() => {
      arrangeCopies();
    });

    it('reads both stored copies of the document', async () => {
      await isAutomatic();

      expect(getContentDocument).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        MOCK_CONTENT_DOCUMENT_ID,
        CONTENT_COPY.DRAFT,
      );
      expect(getContentDocument).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        MOCK_CONTENT_DOCUMENT_ID,
        CONTENT_COPY.PUBLISHED,
      );
    });

    it('is false', async () => {
      await expect(isAutomatic()).resolves.toBe(false);
    });
  });

  it.each([
    [
      'its current copy',
      mockAutomaticRedirectDocument(),
      mockRedirectDocument(),
    ],
    [
      'its published copy',
      mockRedirectDocument(),
      mockAutomaticRedirectDocument(),
    ],
  ])('is true when %s says the site made it', async (_, draft, published) => {
    arrangeCopies(draft, published);

    await expect(isAutomatic()).resolves.toBe(true);
  });

  it('reads nothing outside the redirects section', async () => {
    await expect(isAutomatic(CONTENT_SECTION.LINKS)).resolves.toBe(false);
    expect(getContentDocument).not.toHaveBeenCalled();
  });

  it('is false for a document that is not stored', async () => {
    getContentDocument.mockResolvedValue(undefined);

    await expect(isAutomatic()).resolves.toBe(false);
  });
});
