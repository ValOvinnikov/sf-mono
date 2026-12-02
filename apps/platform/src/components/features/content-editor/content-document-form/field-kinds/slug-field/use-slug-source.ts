import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-provider';
import { readText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { contentFieldAt } from '@platform/utils/content-field-at/content-field-at';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { FIELD_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  readLocalizedValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

export const useSlugSource = (source: TMaybeUndefined<string>) => {
  const { document, language } = useContentDocumentForm();
  const t = useTranslations('contentModel');
  const type = findContentType(document._type);
  const at =
    source && type && 'fields' in type
      ? contentFieldAt(type, [source])
      : undefined;

  if (!at) {
    return undefined;
  }

  const { field, copyKey } = at;
  const stored = document[field.name];

  return {
    name: t(contentModelCopy.label(copyKey)),
    text: readText(
      field.kind === FIELD_KIND.LOCALIZED
        ? readLocalizedValue(stored, language)
        : stored,
    ),
  };
};
