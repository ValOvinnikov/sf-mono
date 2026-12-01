import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import { TAXONOMY_PAGES } from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import {
  reportWhen,
  type TContentRuleProblem,
} from '@shinefold/db/queries/content-rules/content-rule-check';
import { listOtherDocumentsOfType } from '@shinefold/db/queries/content-rules/current-documents';
import {
  languageOrNone,
  readReferenceId,
} from '@shinefold/db/queries/content-rules/document-fields';

export async function validateUniqueTaxonomyReference(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const taxonomyPage = TAXONOMY_PAGES.find(
    ({ pageType }) => pageType === document._type,
  );
  const termId =
    taxonomyPage && readReferenceId(document[taxonomyPage.termField]);

  if (!taxonomyPage || !termId) return [];

  const { termField } = taxonomyPage;
  const language = languageOrNone(document);
  const others = await listOtherDocumentsOfType(tenantId, document);

  return reportWhen(
    others.some(
      (other) =>
        readReferenceId(other[termField]) === termId &&
        languageOrNone(other) === language,
    ),
    {
      path: [termField],
      code: CONTENT_LOOKUP_RULE.UNIQUE_TAXONOMY_REFERENCE,
      params: { language },
    },
  );
}
