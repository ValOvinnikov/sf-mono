import type {
  TPublishSetActions,
  TPublishSetInput,
} from '@platform/server/content/publish-set/publish-set-types';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_LANDING_TEMPLATE_TYPE,
  mockCtaModuleDocument,
  mockLandingPageDocument,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TContentDocumentUses } from '@shinefold/db/queries/content-documents';
import { okResult } from '@shinefold/utils';

const publishSetFaker = createMockFaker(8483);

export const MOCK_SECTION_ID = mockPageId();
export const MOCK_SECTION_TITLE = publishSetFaker.lorem.words(2);
export const MOCK_SECTION_REVISION = publishSetFaker.number.int({
  min: 1,
  max: 50,
});
export const MOCK_SECTION_MEMBER = mockModuleMember(
  MOCK_CTA_MODULE_TYPE,
  MOCK_SECTION_ID,
);
export const MOCK_SECTION_PAGE = mockLandingPageDocument({
  modules: [MOCK_SECTION_MEMBER],
});
export const MOCK_SECTION_POST = mockPostDocument({
  modules: [MOCK_SECTION_MEMBER],
});
export const MOCK_SECTION_TEMPLATE: TContentDocument = {
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: MOCK_LANDING_TEMPLATE_TYPE,
  modules: [MOCK_SECTION_MEMBER],
};
export const MOCK_SECTION_DOCUMENT = mockCtaModuleDocument({
  _id: MOCK_SECTION_ID,
  title: MOCK_SECTION_TITLE,
});

const publishedSet = async ({ revision }: TPublishSetInput) => ({
  outcome: ACTION_OUTCOME.SUCCESS,
  revision: revision + 1,
  published: [],
});

export const mockPublishSetActions = () => ({
  publish: vi.fn<TPublishSetActions['publish']>(publishedSet),
  copyForThisPage: vi.fn<TPublishSetActions['publish']>(publishedSet),
});

export const mockPublishSetInput = (
  overrides: Partial<TPublishSetInput> = {},
): TPublishSetInput => ({
  revision: MOCK_CONTENT_REVISION,
  memberRevisions: { [MOCK_SECTION_ID]: MOCK_SECTION_REVISION },
  isEverywhere: false,
  ...overrides,
});

type TPublishSetArrangement = {
  root?: TContentDocument;
  hasPageDraft?: boolean;
  hasSectionDraft?: boolean;
  isSectionUntitled?: boolean;
  uses?: Record<string, TContentDocumentUses>;
};

export const arrangePublishSetQueries = ({
  root = MOCK_SECTION_PAGE,
  hasPageDraft = true,
  hasSectionDraft = true,
  isSectionUntitled = false,
  uses = {},
}: TPublishSetArrangement = {}) => {
  const contentDocuments = vi.mocked(queries.contentDocuments);
  contentDocuments.getContentDocument.mockResolvedValue(
    mockStoredContentDocument({ document: root }),
  );
  contentDocuments.getContentDocuments.mockResolvedValue([
    mockStoredContentDocument({
      document: MOCK_SECTION_DOCUMENT,
      revision: MOCK_SECTION_REVISION,
    }),
  ]);
  contentDocuments.listContentDocumentRows.mockResolvedValue([
    mockContentListRow({
      type: root._type,
      hasDraft: hasPageDraft,
    }),
    mockContentListRow({
      id: MOCK_SECTION_ID,
      type: MOCK_CTA_MODULE_TYPE,
      title: isSectionUntitled ? undefined : MOCK_SECTION_TITLE,
      hasDraft: hasSectionDraft,
    }),
  ]);
  contentDocuments.listContentDocumentUses.mockResolvedValue(uses);
  contentDocuments.listContentDocumentTranslations.mockResolvedValue([]);
  contentDocuments.publishContentDocuments.mockImplementation(
    async (_tenantId, listed) =>
      okResult({
        documents: listed.map(({ id, revision }) => ({
          id,
          revision: revision + 1,
          before: undefined,
          after: id === MOCK_SECTION_ID ? MOCK_SECTION_DOCUMENT : root,
        })),
        redirects: [],
      }),
  );
};
