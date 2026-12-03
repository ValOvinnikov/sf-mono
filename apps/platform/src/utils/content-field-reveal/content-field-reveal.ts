import {
  contentDocumentCards,
  fieldGroup,
  type TContentDocumentCard,
} from '@platform/utils/content-document-cards/content-document-cards';
import { contentFieldAt } from '@platform/utils/content-field-at/content-field-at';
import type { TFieldGroup } from '@shinefold/config/constants';
import type {
  TContentPath,
  TDocumentType,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

export const revealedFieldPath = (
  type: TDocumentType,
  document: unknown,
  path: TContentPath,
): TContentPath => {
  const prefixes = path.map((_, index) => path.slice(0, index + 1));

  return (
    prefixes.findLast(
      (prefix) =>
        isString(prefix.at(-1)) && contentFieldAt(type, prefix, document),
    ) ?? []
  );
};

export const fieldGroupOf = (
  { fields, groups = [] }: TDocumentType,
  name: TMaybeUndefined<TContentPath[number]>,
): TMaybeUndefined<TFieldGroup> =>
  fieldGroup(
    fields.find((field) => field.name === name),
    groups,
  );

export const fieldCardOf = (
  type: TDocumentType,
  name: TMaybeUndefined<TContentPath[number]>,
): TMaybeUndefined<TContentDocumentCard> =>
  contentDocumentCards(type, undefined).find(({ fieldNames }) =>
    fieldNames.some((fieldName) => fieldName === name),
  );
