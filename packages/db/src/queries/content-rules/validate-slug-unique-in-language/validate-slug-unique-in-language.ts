import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentRuleProblem } from '@shinefold/db/queries/content-rules/content-rule-check';
import { listOtherDocumentsOfType } from '@shinefold/db/queries/content-rules/current-documents';
import {
  languageOrNone,
  readSlug,
} from '@shinefold/db/queries/content-rules/document-fields';

export async function validateSlugUniqueInLanguage(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const slug = readSlug(document);

  if (!slug) return [];

  const language = languageOrNone(document);
  const others = await listOtherDocumentsOfType(tenantId, document);
  const hasClash = others.some(
    (other) => readSlug(other) === slug && languageOrNone(other) === language,
  );

  return hasClash
    ? [
        {
          path: ['slug'],
          code: CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE,
          params: { slug },
        },
      ]
    : [];
}
