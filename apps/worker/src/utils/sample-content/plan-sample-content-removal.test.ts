import { buildStarterDocuments, STARTER_DOCUMENT_IDS } from '@shinefold/config';
import {
  LOCALE_ISO_CODES,
  PORTABLE_TEXT_BLOCK_TYPE,
  SITE_TYPE,
  STARTER_DOCUMENT_ID_PREFIX,
} from '@shinefold/config/constants';
import {
  collectReferenceIds,
  toDraftId,
} from '@shinefold/utils/sanity-document-id';
import { MOCK_NOW } from '@worker/testing/clock/frozen-clock';
import {
  MOCK_OWNER_DOCUMENT_ID,
  MOCK_REVISION,
  MOCK_SITE_NAME,
  mockKeyedReference,
  mockReference,
  mockSampleDocument,
} from '@worker/testing/sample-content/fixtures';

import { planSampleContentRemoval } from './plan-sample-content-removal';

const ids = STARTER_DOCUMENT_IDS;
const locale = LOCALE_ISO_CODES.EN;

function mockNavigationItem(linkId: string, fields = {}) {
  return {
    _key: linkId,
    _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
    link: mockReference(linkId),
    ...fields,
  };
}

function isSample({ id }: { id: string }): boolean {
  return id.startsWith(STARTER_DOCUMENT_ID_PREFIX);
}

function toRemoval(documentId: string) {
  return { documentId, revision: MOCK_REVISION };
}

function kept(id: string) {
  return expect.objectContaining({ id });
}

describe(planSampleContentRemoval, () => {
  it('removes unedited samples and unlinks them from the seeded arrays by key', () => {
    const plan = planSampleContentRemoval({
      locale,
      starterDocuments: [
        mockSampleDocument(ids.BLOG_CTA),
        mockSampleDocument(ids.BLOG_POST_LIST),
        mockSampleDocument(ids.BLOG_ABOUT_LINK),
      ],
      editedIds: new Set(),
      referrers: [
        mockSampleDocument(ids.HOME_TEMPLATE, {
          modules: [mockKeyedReference(ids.BLOG_CTA)],
        }),
        mockSampleDocument(ids.POST_INDEX_TEMPLATE, {
          modules: [mockKeyedReference(ids.BLOG_POST_LIST)],
        }),
        mockSampleDocument(ids.NAVIGATION, {
          items: [mockNavigationItem(ids.BLOG_ABOUT_LINK)],
        }),
      ],
    });

    expect(plan).toEqual({
      removals: [ids.BLOG_ABOUT_LINK, ids.BLOG_CTA, ids.BLOG_POST_LIST].map(
        toRemoval,
      ),
      unlinks: [
        {
          documentId: ids.HOME_TEMPLATE,
          revision: MOCK_REVISION,
          field: 'modules',
          keys: [ids.BLOG_CTA],
        },
        {
          documentId: ids.POST_INDEX_TEMPLATE,
          revision: MOCK_REVISION,
          field: 'modules',
          keys: [ids.BLOG_POST_LIST],
        },
        {
          documentId: ids.NAVIGATION,
          revision: MOCK_REVISION,
          field: 'items',
          keys: [ids.BLOG_ABOUT_LINK],
        },
      ],
      keptEdited: [],
      keptReferenced: [],
    });
  });

  it('keeps a sample listed as edited', () => {
    const plan = planSampleContentRemoval({
      locale,
      starterDocuments: [mockSampleDocument(ids.BLOG_CTA)],
      editedIds: new Set([ids.BLOG_CTA]),
      referrers: [],
    });

    expect(plan).toEqual({
      removals: [],
      unlinks: [],
      keptEdited: [kept(ids.BLOG_CTA)],
      keptReferenced: [],
    });
  });

  it('keeps a sample a single field holds, and the samples it references in turn', () => {
    const plan = planSampleContentRemoval({
      locale,
      starterDocuments: [
        mockSampleDocument(ids.BLOG_HERO, {
          post: mockReference(ids.BLOG_WELCOME_POST),
        }),
        mockSampleDocument(ids.BLOG_WELCOME_POST, {
          author: mockReference(ids.BLOG_AUTHOR),
        }),
        mockSampleDocument(ids.BLOG_AUTHOR),
      ],
      editedIds: new Set(),
      referrers: [
        mockSampleDocument(ids.HOME_TEMPLATE, {
          hero: mockReference(ids.BLOG_HERO),
        }),
      ],
    });

    expect(plan).toEqual({
      removals: [],
      unlinks: [],
      keptEdited: [],
      keptReferenced: [
        ids.BLOG_AUTHOR,
        ids.BLOG_HERO,
        ids.BLOG_WELCOME_POST,
      ].map(kept),
    });
  });

  it.each([
    [
      "the owner's own document",
      mockSampleDocument(MOCK_OWNER_DOCUMENT_ID, {
        topics: [mockKeyedReference(ids.BLOG_TOPIC)],
      }),
    ],
    [
      'a pending draft of a seeded document',
      mockSampleDocument(toDraftId(ids.HOME_TEMPLATE), {
        modules: [mockKeyedReference(ids.BLOG_TOPIC)],
      }),
    ],
    [
      'an edited sample',
      mockSampleDocument(ids.BLOG_WELCOME_POST, {
        topics: [mockKeyedReference(ids.BLOG_TOPIC)],
      }),
    ],
  ])('keeps a sample %s references', (_label, referrer) => {
    const plan = planSampleContentRemoval({
      locale,
      starterDocuments: [mockSampleDocument(ids.BLOG_TOPIC)],
      editedIds: new Set(),
      referrers: [referrer],
    });

    expect(plan.removals).toEqual([]);
    expect(plan.keptReferenced).toEqual([kept(ids.BLOG_TOPIC)]);
  });

  it('keeps a navigation link whose item also holds links the owner added', () => {
    const plan = planSampleContentRemoval({
      locale,
      starterDocuments: [mockSampleDocument(ids.BLOG_ABOUT_LINK)],
      editedIds: new Set(),
      referrers: [
        mockSampleDocument(ids.NAVIGATION, {
          items: [
            mockNavigationItem(ids.BLOG_ABOUT_LINK, {
              subItems: [mockNavigationItem(MOCK_OWNER_DOCUMENT_ID)],
            }),
          ],
        }),
      ],
    });

    expect(plan).toEqual({
      removals: [],
      unlinks: [],
      keptEdited: [],
      keptReferenced: [kept(ids.BLOG_ABOUT_LINK)],
    });
  });

  it('removes samples that only reference each other without unlinking anything', () => {
    const plan = planSampleContentRemoval({
      locale,
      starterDocuments: [
        mockSampleDocument(ids.BLOG_ABOUT_LINK, {
          page: mockReference(ids.BLOG_ABOUT),
        }),
        mockSampleDocument(ids.BLOG_ABOUT),
      ],
      editedIds: new Set(),
      referrers: [],
    });

    expect(plan).toEqual({
      removals: [ids.BLOG_ABOUT, ids.BLOG_ABOUT_LINK].map(toRemoval),
      unlinks: [],
      keptEdited: [],
      keptReferenced: [],
    });
  });

  it("unlinks samples from the home page's own sections", () => {
    const plan = planSampleContentRemoval({
      locale,
      starterDocuments: [mockSampleDocument(ids.BLOG_CTA)],
      editedIds: new Set(),
      referrers: [
        mockSampleDocument(ids.HOME, {
          modules: [mockKeyedReference(ids.BLOG_CTA)],
        }),
      ],
    });

    expect(plan).toEqual({
      removals: [toRemoval(ids.BLOG_CTA)],
      unlinks: [
        {
          documentId: ids.HOME,
          revision: MOCK_REVISION,
          field: 'modules',
          keys: [ids.BLOG_CTA],
        },
      ],
      keptEdited: [],
      keptReferenced: [],
    });
  });

  it.each([
    SITE_TYPE.BLOG,
    SITE_TYPE.PORTFOLIO,
    SITE_TYPE.DOCS,
    SITE_TYPE.BUSINESS,
  ])(
    'removes each removed %s sample page with its own template',
    (siteType) => {
      const sampleDocuments = buildStarterDocuments({
        siteType,
        siteName: MOCK_SITE_NAME,
        locale,
        publishedAt: MOCK_NOW.toISOString(),
      }).map(({ _id, ...fields }) => mockSampleDocument(_id, fields));

      const { removals } = planSampleContentRemoval({
        locale,
        starterDocuments: sampleDocuments.filter(isSample),
        editedIds: new Set(),
        referrers: sampleDocuments.filter((document) => !isSample(document)),
      });

      const removedIds = new Set(removals.map(({ documentId }) => documentId));
      const removedPageTemplateIds = sampleDocuments
        .filter(({ id }) => removedIds.has(id))
        .flatMap(({ copies }) =>
          copies.flatMap(({ template }) => collectReferenceIds(template)),
        );
      expect(removedPageTemplateIds).not.toEqual([]);
      expect(
        removedPageTemplateIds.filter((id) => !removedIds.has(id)),
      ).toEqual([]);
    },
  );
});
