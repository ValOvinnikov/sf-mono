import type { TPortableTextEditorSchema } from '@platform/components/shared/portable-text-editor';
import { CONTENT_TYPE_KIND, FIELD_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  type TField,
  type TRichTextShape,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { toEditorFields } from './to-editor-fields';

const toDefinitions = (names: readonly string[]) =>
  names.map((name) => ({ name }));

const toObjectDefinitions = (names: readonly string[]) =>
  names.map((name) => ({ name, fields: toEditorFields(name) }));

const readRichTextType = (
  typeName: string,
): TMaybeUndefined<TRichTextShape> => {
  const type = findContentType(typeName);

  return type?.kind === CONTENT_TYPE_KIND.RICH_TEXT ? type : undefined;
};

export const readRichTextShape = (
  field: TField,
): TMaybeUndefined<TRichTextShape> => {
  if (field.kind === FIELD_KIND.RICH_TEXT) {
    return 'of' in field ? field.of : readRichTextType(field.type);
  }

  return field.kind === FIELD_KIND.NAMED
    ? readRichTextType(field.type)
    : undefined;
};

export const toEditorSchema = ({
  styles,
  lists,
  decorators,
  annotations,
  embeds,
  isOneLine = false,
}: TRichTextShape): TPortableTextEditorSchema => ({
  styles: toDefinitions(styles),
  lists: toDefinitions(lists),
  decorators: toDefinitions(decorators),
  annotations: toObjectDefinitions(annotations),
  blockObjects: toObjectDefinitions(embeds),
  isOneLine,
});
