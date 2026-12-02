import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestPublishedDocuments,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_PATH,
  MOCK_OTHER_SLUG,
  MOCK_SLUG,
  mockLandingPage,
  mockRedirect,
  mockSlug,
} from '@shinefold/db/testing/content-rules/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import {
  validateAutomaticRedirectUnchanged,
  validateRedirectDestinationPublished,
  validateRedirectSourceNotShadowed,
} from './validate-redirect-page';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

const NO_LANGUAGE = 'no language';
const MOCK_PAGE_PATH = `/${MOCK_SLUG}`;
const MOCK_MISSING_PATH = `/${MOCK_OTHER_SLUG}`;

const pageRedirect = mockRedirect({
  source: MOCK_PAGE_PATH,
  destination: MOCK_PAGE_PATH,
});
const missingRedirect = mockRedirect({
  source: MOCK_MISSING_PATH,
  destination: MOCK_MISSING_PATH,
});

const destinationProblem = {
  path: ['destination'],
  code: CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_PUBLISHED,
  params: {},
};

const sourceProblem = {
  path: ['source'],
  code: CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_SHADOWED,
  params: {},
};

function automaticProblem(field: string) {
  return {
    path: [field],
    code: CONTENT_LOOKUP_RULE.AUTOMATIC_REDIRECT_UNCHANGED,
    params: {},
  };
}

describe(validateRedirectDestinationPublished, () => {
  beforeEach(async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockLandingPage({ slug: mockSlug(MOCK_SLUG) }),
    ]);
  });

  it('reports a destination with no published page', async () => {
    expect(
      await validateRedirectDestinationPublished(tenant().id, missingRedirect),
    ).toEqual([destinationProblem]);
  });

  it.each([
    ['a published page', pageRedirect],
    [NO_LANGUAGE, { ...missingRedirect, language: undefined }],
    ['no destination', { ...missingRedirect, destination: undefined }],
  ])('passes a destination with %s', async (_case, redirect) => {
    expect(
      await validateRedirectDestinationPublished(tenant().id, redirect),
    ).toEqual([]);
  });

  it('reports a destination published only in another language', async () => {
    expect(
      await validateRedirectDestinationPublished(tenant().id, {
        ...pageRedirect,
        language: MOCK_OTHER_LANGUAGE,
      }),
    ).toEqual([destinationProblem]);
  });

  it('reports a destination published only by another tenant', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestPublishedDocuments(otherTenantId, [
      mockLandingPage({ slug: mockSlug(MOCK_OTHER_SLUG) }),
    ]);

    expect(
      await validateRedirectDestinationPublished(tenant().id, missingRedirect),
    ).toEqual([destinationProblem]);
  });
});

describe(validateRedirectSourceNotShadowed, () => {
  beforeEach(async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockLandingPage({ slug: mockSlug(MOCK_SLUG) }),
    ]);
  });

  it('reports a source where a page is published', async () => {
    expect(
      await validateRedirectSourceNotShadowed(tenant().id, pageRedirect),
    ).toEqual([sourceProblem]);
  });

  it.each([
    ['no published page', missingRedirect],
    [NO_LANGUAGE, { ...pageRedirect, language: undefined }],
  ])('passes a source with %s', async (_case, redirect) => {
    expect(
      await validateRedirectSourceNotShadowed(tenant().id, redirect),
    ).toEqual([]);
  });

  it("passes a source where only another tenant's page is published", async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestPublishedDocuments(otherTenantId, [
      mockLandingPage({ slug: mockSlug(MOCK_OTHER_SLUG) }),
    ]);

    expect(
      await validateRedirectSourceNotShadowed(tenant().id, missingRedirect),
    ).toEqual([]);
  });
});

describe(validateAutomaticRedirectUnchanged, () => {
  const automatic = mockRedirect({ isAutomatic: true });

  function check(document = automatic) {
    return validateAutomaticRedirectUnchanged(tenant().id, document);
  }

  beforeEach(async () => {
    await insertTestPublishedDocuments(tenant().id, [automatic]);
  });

  it.each(['source', 'destination'])('reports a changed %s', async (field) => {
    expect(await check({ ...automatic, [field]: MOCK_OTHER_PATH })).toEqual([
      automaticProblem(field),
    ]);
  });

  it('reports both addresses when both changed', async () => {
    expect(
      await check({
        ...automatic,
        source: MOCK_OTHER_PATH,
        destination: MOCK_OTHER_PATH,
      }),
    ).toEqual([automaticProblem('source'), automaticProblem('destination')]);
  });

  it.each([
    ['an unchanged automatic redirect', automatic],
    [
      'a redirect that was not created automatically',
      { ...automatic, isAutomatic: false, source: MOCK_OTHER_PATH },
    ],
  ])('passes %s', async (_case, redirect) => {
    expect(await check(redirect)).toEqual([]);
  });

  it('passes an automatic redirect with no published copy', async () => {
    const draftOnly = mockRedirect({ isAutomatic: true });
    await insertTestContentDocument(db(), tenant().id, { draft: draftOnly });

    expect(await check({ ...draftOnly, source: MOCK_OTHER_PATH })).toEqual([]);
  });
});
