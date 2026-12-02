import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { findTranslationGroup } from '@shinefold/db/queries/content-documents/translation-group';
import { isPlainObject } from '@shinefold/utils/primitives';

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
  return readTranslations(await findTranslationGroup(tenantId, pageId));
}
