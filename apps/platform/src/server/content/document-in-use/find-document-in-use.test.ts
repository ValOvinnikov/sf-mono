import { CONTENT_SECTION } from '@platform/constants/content-editor';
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
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_MODULE_ID,
  mockCtaModuleDocument,
  mockLandingPageDocument,
  mockModuleMember,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockPageId,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES, PERSON_TYPE } from '@shinefold/config/constants';
import { MODULES_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { fromKeys } from 'remeda';

import { findDocumentInUse } from './find-document-in-use';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      listContentDocumentUses: vi.fn(),
      getContentDocuments: vi.fn(),
    },
  },
}));

const { listContentDocumentUses, getContentDocuments } = vi.mocked(
  queries.contentDocuments,
);

const MOCK_PAGE_ID = mockPageId();

const MOCK_REFERRER = mockPersonDocument({
  _id: MOCK_REFERRER_ID,
  name: MOCK_REFERRER_NAME,
  profilePage: mockReference(MOCK_CONTENT_DOCUMENT_ID),
});

const MOCK_MODULE = mockCtaModuleDocument({
  link: mockReference(MOCK_CONTENT_DOCUMENT_ID),
});

const MOCK_PAGE = mockLandingPageDocument({
  _id: MOCK_PAGE_ID,
  [MODULES_FIELD]: [mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_MODULE_ID)],
});

const usedBy = (referrers: ReturnType<typeof mockPageListRow>[]) => ({
  referrers,
  templatePages: [],
});

const givenUses = (usesById: Record<string, ReturnType<typeof usedBy>>) => {
  listContentDocumentUses.mockImplementation(async (_tenantId, ids) =>
    fromKeys(ids, (id) => usesById[id] ?? usedBy([])),
  );
};

const givenDocuments = (documents: TContentDocument[]) => {
  getContentDocuments.mockResolvedValue(
    documents.map((document) => mockStoredContentDocument({ document })),
  );
};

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
  describe('for a document another document links to', () => {
    beforeEach(() => {
      givenUses({
        [MOCK_CONTENT_DOCUMENT_ID]: usedBy([
          mockPageListRow({ id: MOCK_REFERRER_ID, type: PERSON_TYPE }),
        ]),
      });
      givenDocuments([MOCK_REFERRER]);
    });

    it('reads the referrers once per copy before a delete', async () => {
      const places = await findFor();

      expect(places).toHaveLength(1);
      expect(getContentDocuments.mock.calls).toEqual([
        [MOCK_TENANT_ID, [MOCK_REFERRER_ID], CONTENT_COPY.DRAFT],
        [MOCK_TENANT_ID, [MOCK_REFERRER_ID], CONTENT_COPY.PUBLISHED],
      ]);
    });

    it('reads only published copies before an unpublish', async () => {
      await findFor(DOCUMENT_IN_USE_ACTION.UNPUBLISH);

      expect(
        listContentDocumentUses.mock.calls.map(([, , copy]) => copy),
      ).toEqual([CONTENT_COPY.PUBLISHED]);
      expect(getContentDocuments).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        [MOCK_REFERRER_ID],
        CONTENT_COPY.PUBLISHED,
      );
    });
  });

  describe('for a document a page section links to', () => {
    beforeEach(() => {
      givenDocuments([MOCK_PAGE]);
    });

    it('lists the page that uses the section', async () => {
      givenUses({
        [MOCK_CONTENT_DOCUMENT_ID]: usedBy([
          mockPageListRow({ id: MOCK_MODULE_ID, type: MOCK_MODULE._type }),
        ]),
        [MOCK_MODULE_ID]: usedBy([mockPageListRow({ id: MOCK_PAGE_ID })]),
      });

      await expect(findFor()).resolves.toEqual([
        expect.objectContaining({
          documentId: MOCK_PAGE_ID,
          section: CONTENT_SECTION.PAGES,
          fieldPath: MODULES_FIELD,
        }),
      ]);
    });

    it('finds no place while no live page uses the section', async () => {
      givenUses({
        [MOCK_CONTENT_DOCUMENT_ID]: usedBy([
          mockPageListRow({ id: MOCK_MODULE_ID, type: MOCK_MODULE._type }),
        ]),
      });

      await expect(findFor()).resolves.toEqual([]);
      expect(getContentDocuments).not.toHaveBeenCalled();
    });
  });

  it('finds no place when nothing refers to the document', async () => {
    givenUses({});

    await expect(findFor()).resolves.toEqual([]);
    expect(getContentDocuments).not.toHaveBeenCalled();
  });
});
