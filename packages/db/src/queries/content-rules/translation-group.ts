import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { isPlainObject } from '@shinefold/utils/primitives';
import { collectReferenceIds } from '@shinefold/utils/sanity-document-id';

import { listDocumentsOfType } from './current-documents';
import { readReferenceId } from './document-fields';

type TTranslation = { language: unknown; id: TMaybeUndefined<string> };

function readTranslations(
  group: TMaybeUndefined<TContentDocument>,
): TTranslation[] {
  const translations = Array.isArray(group?.translations)
    ? group.translations
    : [];

  return translations.filter(isPlainObject).map((translation) => ({
    language: translation['language'],
    id: readReferenceId(translation['value']),
  }));
}

export async function listTranslations(
  tenantId: string,
  pageId: string,
): Promise<TTranslation[]> {
  const groups = await listDocumentsOfType(tenantId, 'translation.metadata');

  return readTranslations(
    groups.find((candidate) => collectReferenceIds(candidate).includes(pageId)),
  );
}
