import { faker } from '@faker-js/faker';
import { mockRuleScope } from '@shinefold/config/testing/content-model/content-value';

import { COOKIE_STATEMENT_SLUG } from '@shinefold/config/constants';

import { checkLegalDocumentSlug } from './legal-document-slug';

faker.seed(8368);

describe(checkLegalDocumentSlug, () => {
  it('reports the cookie statement slug', () => {
    expect(
      checkLegalDocumentSlug(
        mockRuleScope({ value: { current: COOKIE_STATEMENT_SLUG } }),
      ),
    ).toEqual([{ params: { slug: COOKIE_STATEMENT_SLUG } }]);
  });

  it.each([
    { case: 'another slug', value: { current: faker.lorem.slug() } },
    { case: 'an unset slug', value: undefined },
  ])('passes $case', ({ value }) => {
    expect(checkLegalDocumentSlug(mockRuleScope({ value }))).toEqual([]);
  });
});
