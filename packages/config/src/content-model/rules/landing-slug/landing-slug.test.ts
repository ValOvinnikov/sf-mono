import { faker } from '@faker-js/faker';
import { mockRuleScope } from '@shinefold/config/testing/content-model/content-value';

import {
  LANDING_SLUG_PROBLEM,
  RESERVED_SLUGS,
} from '@shinefold/config/constants';

import { checkLandingSlug } from './landing-slug';

faker.seed(8368);

const MOCK_SLUG = faker.lorem.slug();
const MOCK_RESERVED_SLUG = faker.helpers.arrayElement(RESERVED_SLUGS);
const MOCK_PARENT = { _ref: faker.string.alphanumeric(20) };

const toSlug = (current: string) => ({ _type: 'slug', current });

describe(checkLandingSlug, () => {
  it('reports a slug with a slash', () => {
    expect(
      checkLandingSlug(
        mockRuleScope({ value: toSlug(`${MOCK_SLUG}/${MOCK_SLUG}`) }),
      ),
    ).toEqual([{ params: { reason: LANDING_SLUG_PROBLEM.SLASH } }]);
  });

  it('reports a reserved slug on a top-level page', () => {
    expect(
      checkLandingSlug(mockRuleScope({ value: toSlug(MOCK_RESERVED_SLUG) })),
    ).toEqual([
      {
        params: {
          reason: LANDING_SLUG_PROBLEM.RESERVED,
          slug: MOCK_RESERVED_SLUG,
        },
      },
    ]);
  });

  it.each([
    {
      case: 'a reserved slug under a parent',
      value: toSlug(MOCK_RESERVED_SLUG),
      document: { parent: MOCK_PARENT },
    },
    { case: 'an ordinary slug', value: toSlug(MOCK_SLUG), document: {} },
    { case: 'an unset slug', value: undefined, document: {} },
  ])('passes $case', ({ value, document }) => {
    expect(checkLandingSlug(mockRuleScope({ value, document }))).toEqual([]);
  });
});
