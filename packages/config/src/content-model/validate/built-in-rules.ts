import {
  getMemberSegment,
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
  type TFieldKind,
  URI_SCHEME,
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

const DEFAULT_URI_SCHEMES: readonly string[] = [
  URI_SCHEME.HTTP,
  URI_SCHEME.HTTPS,
];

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

const toSize = (value: unknown): TMaybeUndefined<number> => {
  if (isNumber(value)) {
    return value;
  }

  return isString(value) || Array.isArray(value) ? value.length : undefined;
};

const isSizeBeyond =
  (isBeyond: (size: number, limit: number) => boolean): TBuiltInCheck =>
  (_field, value, limit) => {
    const size = toSize(value);

    return reportWhen(isNumber(size) && isBeyond(size, limit), { limit });
  };

const toDecimals = (value: number): number =>
  String(value).split('.')[1]?.length ?? 0;

const hasAllowedScheme = (field: TField, value: string): boolean => {
  const schemes =
    (field.kind === FIELD_KIND.URL ? field.schemes : undefined) ??
    DEFAULT_URI_SCHEMES;

  return (
    URL.canParse(value) &&
    schemes.includes(new URL(value).protocol.replace(/:$/, ''))
  );
};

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
