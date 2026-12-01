import { faker } from '@faker-js/faker';
import {
  mockReference,
  mockRuleScope,
} from '@shinefold/config/testing/content-model/content-value';

import {
  LANDING_SLUG_PROBLEM,
  RESERVED_SLUGS,
} from '@shinefold/config/constants';

import { checkLandingSlug } from './landing-slug';

faker.seed(8368);

const MOCK_SLUG = faker.lorem.slug();
const MOCK_RESERVED_SLUG = faker.helpers.arrayElement(RESERVED_SLUGS);

const toSlug = (current: string) => ({ _type: 'slug', current });

describe(checkLandingSlug, () => {
  it.each([
    {
      case: 'a slug with a slash',
      slug: `${MOCK_SLUG}/${MOCK_SLUG}`,
      params: { reason: LANDING_SLUG_PROBLEM.SLASH },
    },
    {
      case: 'a reserved slug on a top-level page',
      slug: MOCK_RESERVED_SLUG,
      params: {
        reason: LANDING_SLUG_PROBLEM.RESERVED,
        slug: MOCK_RESERVED_SLUG,
      },
    },
  ])('reports $case', ({ slug, params }) => {
    expect(checkLandingSlug(mockRuleScope({ value: toSlug(slug) }))).toEqual([
      { params },
    ]);
  });

  it.each([
    {
      case: 'a reserved slug under a parent',
      value: toSlug(MOCK_RESERVED_SLUG),
      document: { parent: mockReference() },
    },
    { case: 'an ordinary slug', value: toSlug(MOCK_SLUG), document: {} },
    { case: 'an unset slug', value: undefined, document: {} },
  ])('passes $case', ({ value, document }) => {
    expect(checkLandingSlug(mockRuleScope({ value, document }))).toEqual([]);
  });
});
