import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentRuleProblem } from '@shinefold/db/queries/content-rules/content-rule-check';
import { listOtherDocumentsOfType } from '@shinefold/db/queries/content-rules/current-documents';
import {
  languageOrNone,
  readReferenceId,
} from '@shinefold/db/queries/content-rules/document-fields';
import { findTaxonomyPageByPageType } from '@shinefold/db/queries/content-rules/taxonomy-pages';

export async function validateUniqueTaxonomyReference(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const taxonomyPage = findTaxonomyPageByPageType(document._type);
  const termId =
    taxonomyPage && readReferenceId(document[taxonomyPage.termField]);

  if (!taxonomyPage || !termId) return [];

  const { termField } = taxonomyPage;
  const language = languageOrNone(document);
  const others = await listOtherDocumentsOfType(tenantId, document);
  const hasClash = others.some(
    (other) =>
      readReferenceId(other[termField]) === termId &&
      languageOrNone(other) === language,
  );

  return hasClash
    ? [
        {
          path: [termField],
          code: CONTENT_LOOKUP_RULE.UNIQUE_TAXONOMY_REFERENCE,
          params: { language },
        },
      ]
    : [];
}
