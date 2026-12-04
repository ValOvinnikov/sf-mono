import {
  DOCUMENT_IN_USE_ACTION,
  type TDocumentInUseAction,
} from '@platform/constants/content-revert';
import {
  MOCK_REFERRER_ID,
  MOCK_REFERRER_NAME,
} from '@platform/testing/content-editor/document-in-use-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockPersonDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockPageListRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { findDocumentInUse } from './find-document-in-use';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      listContentDocumentUses: vi.fn(),
      getContentDocument: vi.fn(),
    },
  },
}));

const { listContentDocumentUses, getContentDocument } = vi.mocked(
  queries.contentDocuments,
);

const MOCK_REFERRER = mockPersonDocument({
  _id: MOCK_REFERRER_ID,
  name: MOCK_REFERRER_NAME,
  profilePage: { _type: 'reference', _ref: MOCK_CONTENT_DOCUMENT_ID },
});

const findFor = (
  action: TDocumentInUseAction = DOCUMENT_IN_USE_ACTION.DELETE,
) =>
  findDocumentInUse({
    tenantId: MOCK_TENANT_ID,
    defaultLanguage: LOCALE_ISO_CODES.EN,
    documentId: MOCK_CONTENT_DOCUMENT_ID,
    action,
  });

describe(findDocumentInUse, () => {
  beforeEach(() => {
    listContentDocumentUses.mockResolvedValue({
      [MOCK_CONTENT_DOCUMENT_ID]: {
        referrers: [mockPageListRow({ id: MOCK_REFERRER_ID })],
        templatePages: [],
      },
    });
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: MOCK_REFERRER }),
    );
  });

  it('reads the uses and the referrer from both copies before a delete', async () => {
    const places = await findFor();

    expect(places).toHaveLength(1);
    expect(
      listContentDocumentUses.mock.calls.map(([, , copy]) => copy),
    ).toEqual([CONTENT_COPY.DRAFT, CONTENT_COPY.PUBLISHED]);
    expect(getContentDocument.mock.calls).toEqual([
      [MOCK_TENANT_ID, MOCK_REFERRER_ID, CONTENT_COPY.DRAFT],
      [MOCK_TENANT_ID, MOCK_REFERRER_ID, CONTENT_COPY.PUBLISHED],
    ]);
  });

  it('reads only published copies before an unpublish', async () => {
    await findFor(DOCUMENT_IN_USE_ACTION.UNPUBLISH);

    expect(
      listContentDocumentUses.mock.calls.map(([, , copy]) => copy),
    ).toEqual([CONTENT_COPY.PUBLISHED]);
    expect(getContentDocument).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_REFERRER_ID,
      CONTENT_COPY.PUBLISHED,
    );
  });

  it('finds no place when nothing refers to the document', async () => {
    listContentDocumentUses.mockResolvedValue({});

    await expect(findFor()).resolves.toEqual([]);
    expect(getContentDocument).not.toHaveBeenCalled();
  });
});
