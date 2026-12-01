import { ANSWERS_CASE_TITLE } from '@shinefold/config/testing/content-model/case-title';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { CTA_ACTION_VARIANT } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

import {
  isEachActionVariantUnique,
  isPrimaryActionFirst,
} from './cta-buttons-field';

const { PRIMARY, SECONDARY } = CTA_ACTION_VARIANT;

const toActions = (...variants: TMaybeUndefined<string>[]) =>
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
    case: 'a list holding items that are not actions',
    value: [null, PRIMARY, ...toActions(PRIMARY)],
    isUnique: true,
    isPrimaryFirst: false,
  },
  {
    case: 'actions without a variant',
    value: toActions(undefined, undefined, PRIMARY),
    isUnique: true,
    isPrimaryFirst: false,
  },
];

describe(isEachActionVariantUnique, () => {
  it.each(cases)(ANSWERS_CASE_TITLE, ({ value, isUnique }) => {
    expect(isEachActionVariantUnique(mockFieldScope({ value }))).toBe(isUnique);
  });
});

describe(isPrimaryActionFirst, () => {
  it.each(cases)(ANSWERS_CASE_TITLE, ({ value, isPrimaryFirst }) => {
    expect(isPrimaryActionFirst(mockFieldScope({ value }))).toBe(
      isPrimaryFirst,
    );
  });
});
