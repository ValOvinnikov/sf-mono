import { ANSWERS_CASE_TITLE } from '@shinefold/config/testing/content-model/case-title';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { TENANT_PLAN } from '@shinefold/config/constants';

import { isPlatformPlanHidden } from './pricing-tier';

describe(isPlatformPlanHidden, () => {
  it.each([
    {
      case: 'a tenant that may link plans',
      canLink: true,
      value: undefined,
      expected: false,
    },
    {
      case: 'a tier already linked',
      canLink: false,
      value: TENANT_PLAN.GROWTH,
      expected: false,
    },
    {
      case: 'an unlinked tier on a tenant that may not link plans',
      canLink: false,
      value: undefined,
      expected: true,
    },
  ])(ANSWERS_CASE_TITLE, ({ canLink, value, expected }) => {
    expect(
      isPlatformPlanHidden(
        mockFieldScope({
          value,
          context: mockContentModelContext({ canLinkPlatformPlans: canLink }),
        }),
      ),
    ).toBe(expected);
  });
});
