import { faker } from '@faker-js/faker';
import { ANSWERS_CASE_TITLE } from '@shinefold/config/testing/content-model/case-title';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import type { TFieldCondition, TFieldScope } from './content-model-context';
import { isFieldHidden, isFieldReadOnly } from './field-condition';

faker.seed(8366);

const MOCK_VARIANT = faker.lorem.word();
const MOCK_VALUE = faker.lorem.word();

const conditionCases: {
  case: string;
  condition?: TFieldCondition;
  scope: TFieldScope;
  expected: boolean;
}[] = [
  { case: 'no condition', scope: mockFieldScope(), expected: false },
  {
    case: 'a fixed true',
    condition: true,
    scope: mockFieldScope(),
    expected: true,
  },
  {
    case: 'a predicate reading the document',
    condition: ({ document }) => document['variant'] === MOCK_VARIANT,
    scope: mockFieldScope({ document: { variant: MOCK_VARIANT } }),
    expected: true,
  },
  {
    case: 'a predicate reading the parent',
    condition: ({ parent }) => parent['variant'] === MOCK_VARIANT,
    scope: mockFieldScope({ parent: { variant: MOCK_VARIANT } }),
    expected: true,
  },
  {
    case: 'a predicate reading a parent that does not match',
    condition: ({ parent }) => parent['variant'] === MOCK_VARIANT,
    scope: mockFieldScope({ parent: { variant: faker.lorem.slug() } }),
    expected: false,
  },
  {
    case: 'a predicate reading the value',
    condition: ({ value }) => value === MOCK_VALUE,
    scope: mockFieldScope({ value: MOCK_VALUE }),
    expected: true,
  },
  {
    case: 'a predicate reading the context',
    condition: ({ context }) => context.canLinkPlatformPlans,
    scope: mockFieldScope(),
    expected: false,
  },
  {
    case: 'a predicate reading a live language from the context',
    condition: ({ context }) =>
      context.liveLanguages.includes(LOCALE_ISO_CODES.NL),
    scope: mockFieldScope({
      context: mockContentModelContext({
        liveLanguages: [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL],
      }),
    }),
    expected: true,
  },
];

describe(isFieldHidden, () => {
  it.each(conditionCases)(
    ANSWERS_CASE_TITLE,
    ({ condition, scope, expected }) => {
      expect(isFieldHidden({ isHidden: condition }, scope)).toBe(expected);
    },
  );
});

describe(isFieldReadOnly, () => {
  it.each(conditionCases)(
    ANSWERS_CASE_TITLE,
    ({ condition, scope, expected }) => {
      expect(isFieldReadOnly({ isReadOnly: condition }, scope)).toBe(expected);
    },
  );
});
