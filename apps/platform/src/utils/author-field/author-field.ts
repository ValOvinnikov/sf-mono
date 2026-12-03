import { isReferenceField } from '@platform/utils/reference-value/reference-value';
import {
  CONTENT_TYPE_KIND,
  type FIELD_KIND,
  PERSON_TYPE,
} from '@shinefold/config/constants';
import {
  findContentType,
  type TField,
  type TFieldOf,
} from '@shinefold/config/content-model';

const isAuthorReference = <TCandidate extends TField>(
  field: TCandidate,
): field is TCandidate & TFieldOf<typeof FIELD_KIND.REFERENCE> =>
  isReferenceField(field) && field.to.includes(PERSON_TYPE);

export const findAuthorField = (typeName: string) => {
  const type = findContentType(typeName);

  return type?.kind === CONTENT_TYPE_KIND.DOCUMENT
    ? type.fields.find(isAuthorReference)
    : undefined;
};

export const hasAuthorField = (typeName: string): boolean =>
  Boolean(findAuthorField(typeName));
