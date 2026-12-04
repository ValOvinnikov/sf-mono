import { FIELD_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  type TField,
  type TFieldOf,
} from '@shinefold/config/content-model';
import type { Link } from '@shinefold/config/content-model/generated/content-types';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const LINK_DOCUMENT_TYPE: Link['_type'] = 'link';

export const INTERNAL_REFERENCE_FIELD: keyof Link = 'internalReference';

export const LINK_TYPE_FIELD: keyof Link = 'linkType';

export const linkDocumentFields = (): readonly TField[] => {
  const type = findContentType(LINK_DOCUMENT_TYPE);

  return type && 'fields' in type ? type.fields : [];
};

export const linkPageReferenceField = (): TMaybeUndefined<
  TFieldOf<typeof FIELD_KIND.REFERENCE>
> => {
  const field = linkDocumentFields().find(
    ({ name }) => name === INTERNAL_REFERENCE_FIELD,
  );

  return field?.kind === FIELD_KIND.REFERENCE ? field : undefined;
};
