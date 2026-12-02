import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  insertTestContentDocument,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_DESTINATION_PATH,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_SLUG,
  MOCK_SLUG,
  MOCK_SOURCE_PATH,
  mockLandingPage,
  mockRedirect,
  mockReference,
  mockSlug,
} from '@shinefold/db/testing/content-rules/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { readLandingPlacement } from './read-landing-placement';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

const root = mockLandingPage({ slug: mockSlug(MOCK_OTHER_SLUG) });
const page = mockLandingPage({
  slug: mockSlug(MOCK_SLUG),
  parent: mockReference(root._id),
});
const child = mockLandingPage({
  slug: mockSlug(MOCK_OTHER_SLUG),
  parent: mockReference(page._id),
});
const grandchild = mockLandingPage({
  slug: mockSlug(MOCK_SLUG),
  parent: mockReference(child._id),
});
const newParent = mockLandingPage({ slug: mockSlug(MOCK_SLUG) });
const redirect = mockRedirect();

function read(tenantId: string = tenant().id) {
  return readLandingPlacement(
    tenantId,
    page._id,
    newParent._id,
    MOCK_DEFAULT_LANGUAGE,
  );
}

describe(readLandingPlacement, () => {
  beforeEach(async () => {
    await insertTestPublishedDocuments(tenant().id, [
      root,
      page,
      child,
      grandchild,
      newParent,
      redirect,
      mockRedirect({ language: MOCK_OTHER_LANGUAGE }),
    ]);
  });

  it('returns both chains, the descendants’ slugs and the redirects in the language', async () => {
    expect(await read()).toEqual({
      publishedChain: [page, root],
      parentChain: [newParent],
      descendants: [
        {
          slug: MOCK_OTHER_SLUG,
          children: [{ slug: MOCK_SLUG, children: [] }],
        },
      ],
      redirects: [
        {
          _id: redirect._id,
          source: MOCK_SOURCE_PATH,
          destination: MOCK_DESTINATION_PATH,
          revision: expect.any(Number),
        },
      ],
    });
  });

  it('returns no parent chain for a page moved to the top level', async () => {
    const placement = await readLandingPlacement(
      tenant().id,
      page._id,
      undefined,
      MOCK_DEFAULT_LANGUAGE,
    );

    expect(placement.parentChain).toEqual([]);
  });

  it('leaves out drafts and documents in the trash', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: mockLandingPage({ parent: mockReference(page._id) }),
    });
    await insertTestContentDocument(db(), tenant().id, {
      published: mockRedirect(),
      deletedAt: MOCK_DELETED_AT,
    });

    const { descendants, redirects } = await read();

    expect(descendants).toHaveLength(1);
    expect(redirects).toHaveLength(1);
  });

  it('reads nothing from another tenant', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());

    expect(await read(otherTenantId)).toEqual({
      publishedChain: [],
      parentChain: [],
      descendants: [],
      redirects: [],
    });
  });
});
