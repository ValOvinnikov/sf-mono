import {
  CONTENT_LOOKUP_RULE,
  LANDING_PARENT_CASE,
  type TLandingParentCase,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  insertTestPublishedDocuments,
  MOCK_OTHER_LANGUAGE,
  MOCK_PARENT_ID,
  mockReference,
  mockLandingPage,
} from '@shinefold/db/testing/content-rules/fixtures';
import { toDraftId } from '@shinefold/utils/sanity-document-id';

import { validateLandingParent } from './validate-landing-parent';

vi.mock('@shinefold/db/client');

const { tenant } = useContentDocumentTestDb();

function beneath(parent: TContentDocument) {
  return mockLandingPage({ parent: mockReference(parent._id) });
}

function toProblem(landingParentCase: TLandingParentCase) {
  return {
    path: ['parent'],
    code: CONTENT_LOOKUP_RULE.LANDING_PARENT,
    params: { case: landingParentCase },
  };
}

const root = mockLandingPage({});
const middle = beneath(root);
const leaf = beneath(middle);
const page = mockLandingPage({});
const subPage = beneath(page);
const otherLanguagePage = mockLandingPage({ language: MOCK_OTHER_LANGUAGE });

describe(validateLandingParent, () => {
  function check(document: TContentDocument) {
    return validateLandingParent(tenant().id, document);
  }

  beforeEach(async () => {
    await insertTestPublishedDocuments(tenant().id, [
      root,
      middle,
      leaf,
      page,
      subPage,
      otherLanguagePage,
    ]);
  });

  it.each([
    ['itself', toDraftId(page._id)],
    ['one of its sub-pages', subPage._id],
  ])('reports a page placed beneath %s', async (_case, parentId) => {
    expect(await check({ ...page, parent: mockReference(parentId) })).toEqual([
      toProblem(LANDING_PARENT_CASE.CYCLE),
    ]);
  });

  it('reports a parent in another language', async () => {
    expect(await check(beneath(otherLanguagePage))).toEqual([
      toProblem(LANDING_PARENT_CASE.LANGUAGE),
    ]);
  });

  it('reports a page nested deeper than the limit', async () => {
    expect(await check(beneath(leaf))).toEqual([
      toProblem(LANDING_PARENT_CASE.DEPTH),
    ]);
  });

  it('counts the sub-pages that move with the page towards the limit', async () => {
    expect(await check({ ...page, parent: mockReference(middle._id) })).toEqual(
      [toProblem(LANDING_PARENT_CASE.DEPTH)],
    );
  });

  it.each([
    ['at the deepest level the limit allows', beneath(middle)],
    ['with no parent', mockLandingPage({})],
    [
      'beneath a page that does not exist',
      mockLandingPage({ parent: mockReference(MOCK_PARENT_ID) }),
    ],
  ])('passes a page %s', async (_case, document) => {
    expect(await check(document)).toEqual([]);
  });
});
