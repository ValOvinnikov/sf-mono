import {
  field as fieldOf,
  type TContentType,
  type TField,
  type TFindContentType,
} from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND, FIELD_KIND } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

const isImageType = (type: TMaybeUndefined<TContentType>): boolean =>
  type?.kind === CONTENT_TYPE_KIND.OBJECT && type.isImage === true;

export const toRuleField = (
  field: TField,
  findType: TFindContentType,
): TField =>
  field.kind === FIELD_KIND.NAMED && isImageType(findType(field.type))
    ? fieldOf.image(field.name ?? field.type, { rules: field.rules })
    : field;
