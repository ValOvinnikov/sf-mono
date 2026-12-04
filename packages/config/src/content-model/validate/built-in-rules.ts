import {
  getMemberSegment,
  hasUriScheme,
  readLocalizedStrings,
  readMembers,
  reportWhen,
  type TBuiltInContentRule,
  type TField,
  type TRuleFinding,
} from '@shinefold/config/content-model/format';
import {
  hasLength,
  isPlainObject,
  isString,
} from '@shinefold/utils/primitives';
import { isDeepEqual, isNullish, isNumber, keys, omit } from 'remeda';

import {
  CONTENT_RULE,
  FIELD_KIND,
  RULE_MEASURE,
  type TFieldKind,
  type TRuleMeasure,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

type TBuiltInCheck = (
  field: TField,
  value: unknown,
  limit: number,
) => readonly TRuleFinding[];

const REQUIRED_KEY_BY_KIND: Partial<Record<TFieldKind, string>> = {
  [FIELD_KIND.IMAGE]: 'asset',
  [FIELD_KIND.SLUG]: 'current',
  [FIELD_KIND.REFERENCE]: '_ref',
};

const isMissing = (field: TField, value: unknown): boolean => {
  if (isNullish(value) || value === '') {
    return true;
  }

  if (Array.isArray(value)) {
    return !hasLength(value);
  }

  if (!isPlainObject(value)) {
    return false;
  }

  const requiredKey = REQUIRED_KEY_BY_KIND[field.kind];

  return requiredKey
    ? !value[requiredKey]
    : keys(value).every((key) => key.startsWith('_'));
};

type TMeasuredSize = { size: number; measure: TRuleMeasure };

const toMeasuredSize = (value: unknown): TMaybeUndefined<TMeasuredSize> => {
  if (isNumber(value)) {
    return { size: value, measure: RULE_MEASURE.NUMBER };
  }

  if (isString(value)) {
    return { size: value.length, measure: RULE_MEASURE.TEXT };
  }

  return Array.isArray(value)
    ? { size: value.length, measure: RULE_MEASURE.ITEMS }
    : undefined;
};

const isSizeBeyond =
  (isBeyond: (size: number, limit: number) => boolean): TBuiltInCheck =>
  (_field, value, limit) => {
    const measured = toMeasuredSize(value);
    if (!measured) return [];

    return reportWhen(isBeyond(measured.size, limit), {
      limit,
      measure: measured.measure,
    });
  };

const toDecimals = (value: number): number =>
  String(value).split('.')[1]?.length ?? 0;

const hasAllowedScheme = (field: TField, value: string): boolean =>
  hasUriScheme(
    value,
    field.kind === FIELD_KIND.URL ? field.schemes : undefined,
  );

const toStrings = (field: TField, value: unknown): readonly string[] =>
  field.kind === FIELD_KIND.LOCALIZED
    ? readLocalizedStrings(value)
    : [value].filter(isString);

const findDuplicates = (value: unknown): readonly TRuleFinding[] => {
  const members = readMembers(value);
  const comparable = members.map((member) =>
    isPlainObject(member) ? omit(member, ['_key']) : member,
  );

  return members.flatMap((member, index) =>
    comparable.some(
      (other, otherIndex) =>
        otherIndex !== index && isDeepEqual(comparable[index], other),
    )
      ? [{ path: [getMemberSegment(member, index)] }]
      : [],
  );
};

export const builtInRuleChecks: Readonly<
  Record<TBuiltInContentRule, TBuiltInCheck>
> = {
  [CONTENT_RULE.REQUIRED]: (field, value) =>
    reportWhen(isMissing(field, value)),
  [CONTENT_RULE.MIN]: isSizeBeyond((size, limit) => size < limit),
  [CONTENT_RULE.MAX]: isSizeBeyond((size, limit) => size > limit),
  [CONTENT_RULE.MAX_LENGTH]: (field, value, limit) =>
    reportWhen(
      toStrings(field, value).some((text) => text.length > limit),
      { limit },
    ),
  [CONTENT_RULE.UNIQUE]: (_field, value) => findDuplicates(value),
  [CONTENT_RULE.INTEGER]: (_field, value) =>
    reportWhen(isNumber(value) && !Number.isInteger(value)),
  [CONTENT_RULE.PRECISION]: (_field, value, limit) =>
    reportWhen(isNumber(value) && toDecimals(value) > limit, { limit }),
  [CONTENT_RULE.URI]: (field, value) =>
    reportWhen(
      isString(value) && hasLength(value) && !hasAllowedScheme(field, value),
    ),
};
