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
import { findContentFieldProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { readContentValueAt } from '@platform/utils/content-value-at/content-value-at';
import {
  readLocalizedFieldValue,
  writeLocalizedFieldValue,
} from '@platform/utils/localized-field-value/localized-field-value';
import { FIELD_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  isFieldHidden,
  isFieldReadOnly,
  readObject,
  type TContentProblem,
  type TField,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { useContentDocumentForm } from './content-document-form-provider';

const LOCALIZED_ENTRY_TYPE: Partial<Record<TField['kind'], string>> = {
  [FIELD_KIND.STRING]: 'internationalizedArrayStringValue',
  [FIELD_KIND.TEXT]: 'internationalizedArrayTextValue',
};

export type TContentFieldState = {
  at: TContentFieldAt;
  kind: TContentFieldKind;
  valueField: TField;
  value: unknown;
  setValue: (value: unknown) => void;
  isHidden: boolean;
  isReadOnly: boolean;
  lock: TMaybeUndefined<TContentFieldLock>;
  problem: TMaybeUndefined<TContentProblem>;
  leave: () => void;
};

export const useContentField = (
  path: readonly string[],
): TMaybeUndefined<TContentFieldState> => {
  const form = useContentDocumentForm();
  const { document, context, language, archivedNoticeId } = form;
  const type = findContentType(document._type);
  const at = type && 'fields' in type ? contentFieldAt(type, path) : undefined;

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
  const entryType = LOCALIZED_ENTRY_TYPE[valueField.kind] ?? '';

  return {
    at,
    kind,
    valueField,
    value: isLocalized
      ? readLocalizedFieldValue(storedValue, language)
      : storedValue,
    setValue: (value) =>
      form.setFieldValue(
        steps,
        isLocalized
          ? writeLocalizedFieldValue(storedValue, language, entryType, value)
          : value,
      ),
    isHidden: isFieldHidden(field, scope),
    isReadOnly: Boolean(archivedNoticeId) || isFieldReadOnly(field, scope),
    lock: contentFieldLock(field, context),
    problem: form.isFieldLeft(path)
      ? findContentFieldProblem(
          form.problems,
          path,
          kind === CONTENT_FIELD_KIND.GROUP,
        )
      : undefined,
    leave: () => form.markFieldLeft(path),
  };
};
