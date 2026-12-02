import { STARTER_DOCUMENT_IDS } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import {
  listStarterContent,
  removeStarterContent,
  type TContentDocumentCopies,
} from '@shinefold/db/queries/content-documents';
import { errorResult, okResult } from '@shinefold/utils/result';
import {
  MOCK_CONTENT_REVISION,
  MOCK_OWNER_DOCUMENT_ID,
  MOCK_SAMPLE_TYPE,
  mockContentDocumentCopies,
  mockKeyedReference,
} from '@worker/testing/sample-content/fixtures';
import { MOCK_TENANT_ID } from '@worker/testing/tenant/fixtures';

import { removePostgresSampleContent } from './remove-postgres-sample-content';

vi.mock('@shinefold/db/queries/content-documents');

const ids = STARTER_DOCUMENT_IDS;
const locale = LOCALE_ISO_CODES.EN;

function starter(copies: TContentDocumentCopies, isEdited = false) {
  return { ...copies, type: MOCK_SAMPLE_TYPE, isEdited };
}

const MOCK_HOME_TEMPLATE = mockContentDocumentCopies(
  ids.HOME_TEMPLATE,
  { modules: [mockKeyedReference(ids.BLOG_CTA)] },
  {
    draft: {
      modules: [
        mockKeyedReference(ids.BLOG_CTA),
        mockKeyedReference(ids.BLOG_POST_LIST),
      ],
    },
  },
);
const MOCK_CHANGED_COPY = {
  before: { _id: ids.BLOG_CTA, _type: MOCK_SAMPLE_TYPE },
  after: undefined,
};

describe(removePostgresSampleContent, () => {
  beforeEach(() => {
    vi.mocked(listStarterContent).mockResolvedValue({
      starterDocuments: [
        starter(mockContentDocumentCopies(ids.BLOG_CTA)),
        starter(mockContentDocumentCopies(ids.BLOG_POST_LIST)),
      ],
      referrers: [MOCK_HOME_TEMPLATE],
    });
    vi.mocked(removeStarterContent).mockResolvedValue([MOCK_CHANGED_COPY]);
  });

  it('removes untouched samples and unlinks them from both copies', async () => {
    await expect(
      removePostgresSampleContent(MOCK_TENANT_ID, locale),
    ).resolves.toEqual(
      okResult({
        removed: [ids.BLOG_CTA, ids.BLOG_POST_LIST],
        keptEdited: [],
        keptReferenced: [],
        changedPublishedCopies: [MOCK_CHANGED_COPY],
      }),
    );

    expect(listStarterContent).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID);
    expect(removeStarterContent).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      unlinks: [
        {
          documentId: ids.HOME_TEMPLATE,
          revision: MOCK_CONTENT_REVISION,
          field: 'modules',
          keys: [ids.BLOG_CTA, ids.BLOG_POST_LIST],
        },
      ],
      removals: [ids.BLOG_CTA, ids.BLOG_POST_LIST].map((documentId) => ({
        documentId,
        revision: MOCK_CONTENT_REVISION,
      })),
    });
  });

  it('keeps an edited sample and one the owner’s own document references', async () => {
    vi.mocked(listStarterContent).mockResolvedValue({
      starterDocuments: [
        starter(mockContentDocumentCopies(ids.BLOG_ABOUT), true),
        starter(mockContentDocumentCopies(ids.BLOG_TOPIC)),
      ],
      referrers: [
        mockContentDocumentCopies(MOCK_OWNER_DOCUMENT_ID, {
          topics: [mockKeyedReference(ids.BLOG_TOPIC)],
        }),
      ],
    });
    vi.mocked(removeStarterContent).mockResolvedValue([]);

    await expect(
      removePostgresSampleContent(MOCK_TENANT_ID, locale),
    ).resolves.toEqual(
      okResult({
        removed: [],
        keptEdited: [{ id: ids.BLOG_ABOUT, type: MOCK_SAMPLE_TYPE }],
        keptReferenced: [{ id: ids.BLOG_TOPIC, type: MOCK_SAMPLE_TYPE }],
        changedPublishedCopies: [],
      }),
    );
    expect(removeStarterContent).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      unlinks: [],
      removals: [],
    });
  });

  it('removes nothing when no sample is left', async () => {
    vi.mocked(listStarterContent).mockResolvedValue({
      starterDocuments: [],
      referrers: [],
    });
    vi.mocked(removeStarterContent).mockResolvedValue([]);

    await expect(
      removePostgresSampleContent(MOCK_TENANT_ID, locale),
    ).resolves.toEqual(
      okResult({
        removed: [],
        keptEdited: [],
        keptReferenced: [],
        changedPublishedCopies: [],
      }),
    );
  });

  it('fails when a document changed after it was read', async () => {
    vi.mocked(removeStarterContent).mockResolvedValue(undefined);

    await expect(
      removePostgresSampleContent(MOCK_TENANT_ID, locale),
    ).resolves.toEqual(errorResult());
  });
});
