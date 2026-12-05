import {
  CONTENT_FIELD_KIND,
  type TContentFieldKind,
  type TContentFieldLock,
} from '@platform/constants/content-editor';
import {
  contentFieldAt,
  type TContentFieldAt,
} from '@platform/utils/content-field-at/content-field-at';
import { toContentFieldKind } from '@platform/utils/content-field-kind/content-field-kind';
import { contentFieldLock } from '@platform/utils/content-field-lock/content-field-lock';
import {
  fieldProblems,
  findContentFieldProblem,
} from '@platform/utils/content-field-problem/content-field-problem';
import { readContentValueAt } from '@platform/utils/content-value-at/content-value-at';
import { writeLocalizedFieldValue } from '@platform/utils/localized-field-value/localized-field-value';
import {
  FIELD_KIND,
  LOCALE_BCP47_TAGS,
  type TLocaleBcp47Tag,
} from '@shinefold/config/constants';
import {
  findContentType,
  isFieldHidden,
  isFieldReadOnly,
  LANGUAGE_FIELD,
  readLocalizedValue,
  readObject,
  type TContentPath,
  type TContentProblem,
  type TField,
  toLocalizedSuffix,
  toLocalizedValueTypeValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

import { useContentDocumentForm } from './content-document-form-context';

const CONTAINER_KINDS: readonly TContentFieldKind[] = [
  CONTENT_FIELD_KIND.GROUP,
  CONTENT_FIELD_KIND.ARRAY_OF_OBJECTS,
];

export type TContentFieldState = {
  at: TContentFieldAt;
  kind: TContentFieldKind;
  valueField: TField;
  value: unknown;
  isLocalized: boolean;
  lang: TMaybeUndefined<TLocaleBcp47Tag>;
  setValue: (value: unknown) => void;
  isHidden: boolean;
  isReadOnly: boolean;
  lock: TMaybeUndefined<TContentFieldLock>;
  problem: TMaybeUndefined<TContentProblem>;
  leave: () => void;
};

export const useContentField = (
  path: TContentPath,
): TMaybeUndefined<TContentFieldState> => {
  const form = useContentDocumentForm();
  const { document, context, language, readOnlyNoticeId, site } = form;
  const type = findContentType(document._type);
  const at =
    type && 'fields' in type ? contentFieldAt(type, path, document) : undefined;

  if (!at) {
    return undefined;
  }

  const { field, steps } = at;
  const parent = readObject(readContentValueAt(document, path.slice(0, -1)));
  const storedValue = parent[field.name];
  const scope = { document, parent, value: storedValue, context };
  const kind = toContentFieldKind(field);
  const isLocalized = field.kind === FIELD_KIND.LOCALIZED;
  const valueField = isLocalized ? field.of : field;
  const isInLanguage = isLocalized || isString(document[LANGUAGE_FIELD]);

  return {
    at,
    kind,
    valueField,
    value: isLocalized
      ? readLocalizedValue(storedValue, language)
      : storedValue,
    isLocalized,
    lang: isInLanguage ? LOCALE_BCP47_TAGS[language] : undefined,
    setValue: (value) =>
      form.setFieldValue(
        steps,
        isLocalized
          ? writeLocalizedFieldValue(
              storedValue,
              language,
              toLocalizedValueTypeValue(toLocalizedSuffix(field.of)),
              value,
            )
          : value,
      ),
    isHidden:
      isFieldHidden(field, scope) ||
      (path.length === 1 &&
        Boolean(site.hiddenFieldNames?.includes(field.name))),
    isReadOnly: Boolean(readOnlyNoticeId) || isFieldReadOnly(field, scope),
    lock: contentFieldLock(field, context),
    problem: form.isFieldLeft(path)
      ? findContentFieldProblem(
          fieldProblems(form.problems, {
            path,
            kind,
            language: isLocalized ? language : undefined,
            document,
            defaultLanguage: context.defaultLanguage,
          }),
          path,
          CONTAINER_KINDS.includes(kind),
        )
      : undefined,
    leave: () => form.markFieldLeft(path),
  };
};
