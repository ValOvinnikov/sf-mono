import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_SLUG,
  MOCK_SLUG,
  mockLandingPage,
  mockPage,
  mockPost,
  mockReference,
  mockSlug,
} from '@shinefold/db/testing/content-rules/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { hasPublishedPageAtPath } from './published-page-at-path';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

const parent = mockLandingPage({ slug: mockSlug(MOCK_OTHER_SLUG) });
const child = mockLandingPage({
  slug: mockSlug(MOCK_SLUG),
  parent: mockReference(parent._id),
});

describe(hasPublishedPageAtPath, () => {
  function check(path: string, language: string = MOCK_DEFAULT_LANGUAGE) {
    return hasPublishedPageAtPath(tenant().id, path, language);
  }

  beforeEach(async () => {
    await insertTestPublishedDocuments(tenant().id, [
      parent,
      child,
      mockPost({ slug: mockSlug(MOCK_SLUG) }),
      mockPage('page_topic', { slug: mockSlug(MOCK_SLUG) }),
    ]);
  });

  it.each([
    ['the home page', '/'],
    ['a fixed route', '/blog/page/2'],
    ['a post', `/blog/${MOCK_SLUG}`],
    ['a topic page', `/topics/${MOCK_SLUG}`],
    ['a page of a topic page', `/topics/${MOCK_SLUG}/page/2`],
    ['a landing page', `/${MOCK_OTHER_SLUG}`],
    ['a landing page beneath its parent', `/${MOCK_OTHER_SLUG}/${MOCK_SLUG}`],
  ])('finds %s', async (_case, path) => {
    expect(await check(path)).toBe(true);
  });

  it.each([
    ['a post that does not exist', `/blog/${MOCK_OTHER_SLUG}`],
    ['a page of a post', `/blog/${MOCK_SLUG}/page/2`],
    ['a landing page away from its parent', `/${MOCK_SLUG}`],
    ['a tag page that does not exist', `/tags/${MOCK_SLUG}`],
  ])('finds nothing at %s', async (_case, path) => {
    expect(await check(path)).toBe(false);
  });

  it('finds nothing in another language', async () => {
    expect(await check(`/blog/${MOCK_SLUG}`, MOCK_OTHER_LANGUAGE)).toBe(false);
  });

  it('ignores a page that is only a draft', async () => {
    const draft = mockPage('page_tag', { slug: mockSlug(MOCK_SLUG) });
    await insertTestContentDocument(db(), tenant().id, { draft });

    expect(await check(`/tags/${MOCK_SLUG}`)).toBe(false);
  });

  it("ignores another tenant's page", async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestPublishedDocuments(otherTenantId, [
      mockPage('page_tag', { slug: mockSlug(MOCK_SLUG) }),
    ]);

    expect(await check(`/tags/${MOCK_SLUG}`)).toBe(false);
  });
});
