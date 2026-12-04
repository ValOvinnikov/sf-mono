import {
  CONTENT_FIELD_KIND,
  type TContentFieldKind,
} from '@platform/constants/content-editor';
import { RICH_TEXT_TABLE_FIELD } from '@platform/constants/rich-text-table';
import {
  CONTENT_TYPE_KIND,
  FIELD_DISPLAY,
  FIELD_KIND,
  PORTABLE_TEXT_BLOCK_TYPE,
  REFERENCE_FILTER,
  type TFieldDisplay,
} from '@shinefold/config/constants';
import {
  findContentType,
  type TField,
  type TNamedField,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

const KIND_BY_DISPLAY = {
  [FIELD_DISPLAY.DROPDOWN]: CONTENT_FIELD_KIND.CHOICE_DROPDOWN,
  [FIELD_DISPLAY.RADIO]: CONTENT_FIELD_KIND.CHOICE_RADIO,
  [FIELD_DISPLAY.SEGMENTED]: CONTENT_FIELD_KIND.CHOICE_SEGMENTED,
  [FIELD_DISPLAY.TILES]: CONTENT_FIELD_KIND.CHOICE_TILES,
} as const satisfies Record<TFieldDisplay, TContentFieldKind>;

export type TFieldsOwner = {
  fields: readonly TNamedField[];
  typeName?: string;
};

const toNamedKind = (typeName: string): TContentFieldKind => {
  const type = findContentType(typeName);

  if (type?.kind === CONTENT_TYPE_KIND.RICH_TEXT) {
    return CONTENT_FIELD_KIND.RICH_TEXT;
  }

  return type?.kind === CONTENT_TYPE_KIND.OBJECT && type.isImage
    ? CONTENT_FIELD_KIND.IMAGE
    : CONTENT_FIELD_KIND.GROUP;
};

const isModuleMember = (member: TField): boolean =>
  member.kind === FIELD_KIND.REFERENCE &&
  member.filter === REFERENCE_FILTER.ENTITLED_MODULE;

const readTableRowsField = (): TMaybeUndefined<TField> => {
  const table = findContentType(PORTABLE_TEXT_BLOCK_TYPE.TABLE);

  return table?.kind === CONTENT_TYPE_KIND.OBJECT
    ? table.fields.find(({ name }) => name === RICH_TEXT_TABLE_FIELD.ROWS)
    : undefined;
};

const TABLE_ROWS_FIELD = readTableRowsField();

const toArrayKind = (members: readonly TField[]): TContentFieldKind => {
  if (members.every(isModuleMember)) {
    return CONTENT_FIELD_KIND.ARRAY_OF_MODULES;
  }

  return members.every(({ kind }) => kind === FIELD_KIND.REFERENCE)
    ? CONTENT_FIELD_KIND.ARRAY_OF_REFERENCES
    : CONTENT_FIELD_KIND.ARRAY_OF_OBJECTS;
};

export const toContentFieldKind = (field: TField): TContentFieldKind => {
  switch (field.kind) {
    case FIELD_KIND.STRING:
      return field.display
        ? KIND_BY_DISPLAY[field.display]
        : CONTENT_FIELD_KIND.STRING;
    case FIELD_KIND.ARRAY:
      return field === TABLE_ROWS_FIELD
        ? CONTENT_FIELD_KIND.TABLE
        : toArrayKind(field.of);
    case FIELD_KIND.OBJECT:
      return CONTENT_FIELD_KIND.GROUP;
    case FIELD_KIND.NAMED:
      return toNamedKind(field.type);
    case FIELD_KIND.LOCALIZED:
      return toContentFieldKind(field.of);
    default:
      return field.kind;
  }
};

export const getGroupFields = (
  field: TField,
): TMaybeUndefined<TFieldsOwner> => {
  if (field.kind === FIELD_KIND.OBJECT) {
    return { fields: field.fields };
  }

  if (field.kind !== FIELD_KIND.NAMED) {
    return undefined;
  }

  const type = findContentType(field.type);

  return type?.kind === CONTENT_TYPE_KIND.OBJECT && !type.isImage
    ? { fields: type.fields, typeName: type.name }
    : undefined;
};

export const getImageFields = (
  field: TField,
): TMaybeUndefined<TFieldsOwner> => {
  if (field.kind === FIELD_KIND.IMAGE) {
    return { fields: field.fields ?? [] };
  }

  if (field.kind !== FIELD_KIND.NAMED) {
    return undefined;
  }

  const type = findContentType(field.type);

  return type?.kind === CONTENT_TYPE_KIND.OBJECT && type.isImage
    ? { fields: type.fields, typeName: type.name }
    : undefined;
};

export const getNestedFields = (field: TField): TMaybeUndefined<TFieldsOwner> =>
  getGroupFields(field) ?? getImageFields(field);
