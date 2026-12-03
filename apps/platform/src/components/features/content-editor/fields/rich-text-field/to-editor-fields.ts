import { PORTABLE_TEXT_FIELD_TYPE } from '@platform/constants/portable-text';
import type { FieldDefinition } from '@portabletext/editor';
import {
  CONTENT_TYPE_KIND,
  FIELD_KIND,
  type TFieldKind,
} from '@shinefold/config/constants';
import {
  findContentType,
  imageValueFields,
  type TImageValueEntry,
} from '@shinefold/config/content-model';

const { STRING, NUMBER, BOOLEAN, OBJECT, ARRAY } = PORTABLE_TEXT_FIELD_TYPE;

const FIELD_TYPE_BY_KIND: Record<TFieldKind, FieldDefinition['type']> = {
  [FIELD_KIND.STRING]: STRING,
  [FIELD_KIND.TEXT]: STRING,
  [FIELD_KIND.NUMBER]: NUMBER,
  [FIELD_KIND.BOOLEAN]: BOOLEAN,
  [FIELD_KIND.SLUG]: OBJECT,
  [FIELD_KIND.URL]: STRING,
  [FIELD_KIND.DATETIME]: STRING,
  [FIELD_KIND.REFERENCE]: OBJECT,
  [FIELD_KIND.ARRAY]: ARRAY,
  [FIELD_KIND.OBJECT]: OBJECT,
  [FIELD_KIND.NAMED]: OBJECT,
  [FIELD_KIND.IMAGE]: OBJECT,
  [FIELD_KIND.CODE]: OBJECT,
  [FIELD_KIND.RICH_TEXT]: ARRAY,
  [FIELD_KIND.LOCALIZED]: ARRAY,
};

const toFieldDefinition = (entry: TImageValueEntry): FieldDefinition => ({
  name: entry.name,
  type: 'kind' in entry ? FIELD_TYPE_BY_KIND[entry.kind] : OBJECT,
});

export const toEditorFields = (typeName: string): FieldDefinition[] => {
  const type = findContentType(typeName);

  if (type?.kind !== CONTENT_TYPE_KIND.OBJECT) return [];

  const entries = type.isImage
    ? [...imageValueFields, ...type.fields]
    : type.fields;

  return entries.map(toFieldDefinition);
};
