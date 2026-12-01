import { faker } from '@faker-js/faker';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';

import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import type { TFieldCondition, TFieldScope } from './content-model-context';
import { isFieldHidden, isFieldReadOnly } from './field-condition';

faker.seed(8366);

const MOCK_VARIANT = faker.lorem.word();
const MOCK_VALUE = faker.lorem.word();
const CONDITION_CASE_TITLE = 'answers $case';

const mockScope = (overrides: Partial<TFieldScope> = {}): TFieldScope => ({
  document: {},
  parent: {},
  value: undefined,
  context: mockContentModelContext(),
  ...overrides,
});

const conditionCases: {
  case: string;
  condition?: TFieldCondition;
  scope: TFieldScope;
  expected: boolean;
}[] = [
  { case: 'no condition', scope: mockScope(), expected: false },
  { case: 'a fixed true', condition: true, scope: mockScope(), expected: true },
  {
    case: 'a predicate reading the document',
    condition: ({ document }) => document['variant'] === MOCK_VARIANT,
    scope: mockScope({ document: { variant: MOCK_VARIANT } }),
    expected: true,
  },
  {
    case: 'a predicate reading the parent',
    condition: ({ parent }) => parent['variant'] === MOCK_VARIANT,
    scope: mockScope({ parent: { variant: MOCK_VARIANT } }),
    expected: true,
  },
  {
    case: 'a predicate reading a parent that does not match',
    condition: ({ parent }) => parent['variant'] === MOCK_VARIANT,
    scope: mockScope({ parent: { variant: faker.lorem.slug() } }),
    expected: false,
  },
  {
    case: 'a predicate reading the value',
    condition: ({ value }) => value === MOCK_VALUE,
    scope: mockScope({ value: MOCK_VALUE }),
    expected: true,
  },
  {
    case: 'a predicate reading the context',
    condition: ({ context }) => context.canLinkPlatformPlans,
    scope: mockScope(),
    expected: false,
  },
  {
    case: 'a predicate reading a live language from the context',
    condition: ({ context }) =>
      context.liveLanguages.includes(LOCALE_ISO_CODES.NL),
    scope: mockScope({
      context: mockContentModelContext({
        liveLanguages: [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL],
      }),
    }),
    expected: true,
  },
];

describe(isFieldHidden, () => {
  it.each(conditionCases)(
    CONDITION_CASE_TITLE,
    ({ condition, scope, expected }) => {
      expect(isFieldHidden({ isHidden: condition }, scope)).toBe(expected);
    },
  );
});

describe(isFieldReadOnly, () => {
  it.each(conditionCases)(
    CONDITION_CASE_TITLE,
    ({ condition, scope, expected }) => {
      expect(isFieldReadOnly({ isReadOnly: condition }, scope)).toBe(expected);
    },
  );
});
