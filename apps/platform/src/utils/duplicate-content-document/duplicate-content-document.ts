import { DUPLICATE_CLEARED_FIELDS_BY_TYPE } from '@platform/constants/content-type-values';
import { FIELD_KIND } from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model/registry';
import type { TContentDocument } from '@shinefold/config/types';
import { omit } from 'remeda';

const addressFieldNames = (typeName: string): string[] => {
  const type = findContentType(typeName);

  return type && 'fields' in type
    ? type.fields
        .filter(({ kind }) => kind === FIELD_KIND.SLUG)
        .map(({ name }) => name)
    : [];
};

export const duplicateContentDocument = (
  document: TContentDocument,
  id: string,
): TContentDocument => ({
  ...omit(document, [
    ...addressFieldNames(document._type),
    ...(DUPLICATE_CLEARED_FIELDS_BY_TYPE[document._type] ?? []),
  ]),
  _id: id,
});
