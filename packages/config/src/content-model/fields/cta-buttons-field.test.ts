import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { CTA_ACTION_VARIANT } from '@shinefold/config/constants';

import {
  isEachActionVariantUnique,
  isPrimaryActionFirst,
} from './cta-buttons-field';

const { PRIMARY, SECONDARY } = CTA_ACTION_VARIANT;

const CASE_TITLE = 'answers $case';

const toActions = (...variants: (string | undefined)[]) =>
  variants.map((variant) => ({ variant }));

const cases: {
  case: string;
  value: unknown;
  isUnique: boolean;
  isPrimaryFirst: boolean;
}[] = [
  {
    case: 'no actions',
    value: undefined,
    isUnique: true,
    isPrimaryFirst: true,
  },
  {
    case: 'a primary then a secondary',
    value: toActions(PRIMARY, SECONDARY),
    isUnique: true,
    isPrimaryFirst: true,
  },
  {
    case: 'a secondary then a primary',
    value: toActions(SECONDARY, PRIMARY),
    isUnique: true,
    isPrimaryFirst: false,
  },
  {
    case: 'two secondaries',
    value: toActions(SECONDARY, SECONDARY),
    isUnique: false,
    isPrimaryFirst: true,
  },
  {
    case: 'a repeated primary after a secondary',
    value: toActions(SECONDARY, PRIMARY, PRIMARY),
    isUnique: false,
    isPrimaryFirst: true,
  },
  {
    case: 'actions without a variant',
    value: toActions(undefined, undefined, PRIMARY),
    isUnique: true,
    isPrimaryFirst: false,
  },
];

describe(isEachActionVariantUnique, () => {
  it.each(cases)(CASE_TITLE, ({ value, isUnique }) => {
    expect(isEachActionVariantUnique(mockFieldScope({ value }))).toBe(isUnique);
  });
});

describe(isPrimaryActionFirst, () => {
  it.each(cases)(CASE_TITLE, ({ value, isPrimaryFirst }) => {
    expect(isPrimaryActionFirst(mockFieldScope({ value }))).toBe(
      isPrimaryFirst,
    );
  });
});
