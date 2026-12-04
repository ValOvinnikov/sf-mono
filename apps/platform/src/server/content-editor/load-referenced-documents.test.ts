import { SANITY_BUILT_IN_TYPE } from '@platform/constants/content-editor';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import {
  MOCK_LINK_TITLE,
  mockLinkDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { loadReferencedDocuments } from './load-referenced-documents';

vi.mock('@platform/server/content-editor/list-content-rows', () => ({
  listContentRows: vi.fn(),
}));

const referencedFaker = createMockFaker(8424);

const MOCK_TENANT = { id: MOCK_TENANT_ID, locale: LOCALE_ISO_CODES.EN };
const MOCK_PAGE_ID = referencedFaker.string.uuid();
const MOCK_UNRELATED_ID = referencedFaker.string.uuid();

describe(loadReferencedDocuments, () => {
  it('reads nothing for a document that points nowhere', async () => {
    const documents = await loadReferencedDocuments(
      MOCK_TENANT,
      mockLinkDocument(),
    );

    expect(documents).toEqual({});
    expect(listContentRows).not.toHaveBeenCalled();
  });

  it('resolves only the documents the edited one points to', async () => {
    vi.mocked(listContentRows).mockResolvedValueOnce([
      mockContentListRow({ id: MOCK_PAGE_ID }),
      mockContentListRow({ id: MOCK_UNRELATED_ID }),
    ]);

    const documents = await loadReferencedDocuments(
      MOCK_TENANT,
      mockLinkDocument({
        internalReference: {
          _type: SANITY_BUILT_IN_TYPE.REFERENCE,
          _ref: MOCK_PAGE_ID,
        },
      }),
    );

    expect(Object.keys(documents)).toEqual([MOCK_PAGE_ID]);
    expect(documents[MOCK_PAGE_ID]?.title).toBe(MOCK_LINK_TITLE);
  });
});
