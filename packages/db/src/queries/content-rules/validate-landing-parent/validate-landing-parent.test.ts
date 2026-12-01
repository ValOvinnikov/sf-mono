import {
  CONTENT_LOOKUP_RULE,
  LANDING_PARENT_CASE,
  type TLandingParentCase,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import {
  buildTestRuleDocument,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  MOCK_PARENT_ID,
  toTestReference,
} from '@shinefold/db/testing/content-rules/fixtures';
import { useContentRuleTestDb } from '@shinefold/db/testing/content-rules/rule-test-setup';
import { toDraftId } from '@shinefold/utils/sanity-document-id';

import { validateLandingParent } from './validate-landing-parent';

vi.mock('@shinefold/db/client');

const { tenant } = useContentRuleTestDb();

function buildLanding(fields: Partial<TContentDocument> = {}) {
  return buildTestRuleDocument('page_landing', {
    language: MOCK_DEFAULT_LANGUAGE,
    ...fields,
  });
}

function beneath(parent: TContentDocument) {
  return buildLanding({ parent: toTestReference(parent._id) });
}

function toProblem(landingParentCase: TLandingParentCase) {
  return {
    path: ['parent'],
    code: CONTENT_LOOKUP_RULE.LANDING_PARENT,
    params: { case: landingParentCase },
  };
}

const root = buildLanding();
const middle = beneath(root);
const leaf = beneath(middle);
const page = buildLanding();
const subPage = beneath(page);
const otherLanguagePage = buildLanding({ language: MOCK_OTHER_LANGUAGE });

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
    expect(await check({ ...page, parent: toTestReference(parentId) })).toEqual(
      [toProblem(LANDING_PARENT_CASE.CYCLE)],
    );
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
    expect(
      await check({ ...page, parent: toTestReference(middle._id) }),
    ).toEqual([toProblem(LANDING_PARENT_CASE.DEPTH)]);
  });

  it.each([
    ['at the deepest level the limit allows', beneath(middle)],
    ['with no parent', buildLanding()],
    [
      'beneath a page that does not exist',
      buildLanding({ parent: toTestReference(MOCK_PARENT_ID) }),
    ],
  ])('passes a page %s', async (_case, document) => {
    expect(await check(document)).toEqual([]);
  });
});
