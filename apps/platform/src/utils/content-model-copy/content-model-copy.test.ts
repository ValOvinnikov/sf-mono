import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-editor';
import de from '@platform/i18n/messages/de.json';
import en from '@platform/i18n/messages/en.json';
import es from '@platform/i18n/messages/es.json';
import fr from '@platform/i18n/messages/fr.json';
import nl from '@platform/i18n/messages/nl.json';
import { getGroupFields } from '@platform/utils/content-field-kind/content-field-kind';
import { referenceTargetTypes } from '@platform/utils/reference-targets/reference-targets';
import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  CURRENCY,
  FIELD_KIND,
} from '@shinefold/config/constants';
import {
  findContentType,
  type TNamedField,
} from '@shinefold/config/content-model';
import { isString } from '@shinefold/utils/primitives';
import { entries, flatMap, unique, values } from 'remeda';

import { contentFieldCopyKey, contentModelCopy } from './content-model-copy';

const CATALOGUES = { en, de, es, fr, nl };

const memberTypes = (field: TNamedField): readonly string[] =>
  field.kind === FIELD_KIND.ARRAY
    ? field.of.flatMap((member) =>
        member.kind === FIELD_KIND.NAMED ? [member.type] : [],
      )
    : [];

const optionKeys = (field: TNamedField, copyKey: string): string[] => {
  const valueField = field.kind === FIELD_KIND.LOCALIZED ? field.of : field;

  return valueField.kind === FIELD_KIND.STRING &&
    valueField.options &&
    valueField.options !== CURRENCY
    ? values(valueField.options).map((value) =>
        contentModelCopy.option(copyKey, value),
      )
    : [];
};

const fieldKeys = (
  fields: readonly TNamedField[],
  ownerKey: string,
): string[] =>
  fields.flatMap((field) => {
    const copyKey = contentFieldCopyKey(ownerKey, field.name);
    const group = getGroupFields(field);
    const nestedKeys = group?.typeName
      ? typeKeys(group.typeName)
      : fieldKeys(group?.fields ?? [], copyKey);

    return [
      contentModelCopy.label(copyKey),
      ...optionKeys(field, copyKey),
      ...nestedKeys,
      ...memberTypes(field).flatMap(typeKeys),
    ];
  });

const typeKeys = (typeName: string): string[] => {
  const type = findContentType(typeName);

  if (!type || type.kind === CONTENT_TYPE_KIND.RICH_TEXT) {
    return [];
  }

  return [
    contentModelCopy.typeTitle(typeName),
    ...(type.fieldsets ?? []).map(({ name }) =>
      contentModelCopy.fieldset(typeName, name),
    ),
    ...fieldKeys(type.fields, typeName),
  ];
};

const REPEATER_LISTS = {
  module_pricing: 'tiers',
  module_timeline: 'items',
  module_stats: 'stats',
  module_logoWall: 'logos',
};

const repeaterKeys = (moduleType: string, listName: string): string[] => {
  const type = findContentType(moduleType);
  const list =
    type && type.kind !== CONTENT_TYPE_KIND.RICH_TEXT
      ? type.fields.find(({ name }) => name === listName)
      : undefined;

  return [
    contentModelCopy.typeTitle(moduleType),
    ...(list ? fieldKeys([list], moduleType) : []),
  ];
};

const REQUIRED_KEYS = unique([
  ...flatMap(values(CONTENT_SECTION_EDITORS), ({ types }) =>
    types.flatMap(typeKeys),
  ),
  ...entries(REPEATER_LISTS).flatMap(([moduleType, listName]) =>
    repeaterKeys(moduleType, listName),
  ),
  ...flatMap(values(CONTENT_SECTION_EDITORS), ({ types }) =>
    types.flatMap(referenceTargetTypes).map(contentModelCopy.typeTitle),
  ),
  ...values(CONTENT_RULE).map(contentModelCopy.rule),
]);

const readKey = (catalogue: unknown, key: string): unknown =>
  key
    .split('.')
    .reduce<unknown>(
      (node, segment) =>
        node && typeof node === 'object'
          ? (node as Record<string, unknown>)[segment]
          : undefined,
      catalogue,
    );

describe('contentModel catalogue', () => {
  it.each(Object.entries(CATALOGUES))(
    'has every key an editable type needs in %s',
    (_locale, catalogue) => {
      const missing = REQUIRED_KEYS.filter(
        (key) => !isString(readKey(catalogue.contentModel, key)),
      );

      expect(missing).toEqual([]);
    },
  );
});
