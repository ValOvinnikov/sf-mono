import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import {
  LANDING_PARENT_FIELD,
  SLUG_FIELD,
} from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import {
  reportWhen,
  type TContentRuleProblem,
} from '@shinefold/db/queries/content-rules/content-rule-check';
import { listOtherDocumentsOfType } from '@shinefold/db/queries/content-rules/current-documents';
import {
  languageOrNone,
  readPublishedReferenceIdOrNone,
  readReferenceIdOrNone,
  readSlug,
} from '@shinefold/db/queries/content-rules/document-fields';

export async function validateLandingSlugUniqueAmongSiblings(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const slug = readSlug(document);

  if (!slug) return [];

  const language = languageOrNone(document);
  const parentId = readPublishedReferenceIdOrNone(
    document[LANDING_PARENT_FIELD],
  );
  const others = await listOtherDocumentsOfType(tenantId, document);

  return reportWhen(
    others.some(
      (other) =>
        readSlug(other) === slug &&
        languageOrNone(other) === language &&
        readReferenceIdOrNone(other[LANDING_PARENT_FIELD]) === parentId,
    ),
    {
      path: [SLUG_FIELD],
      code: CONTENT_LOOKUP_RULE.LANDING_SLUG_UNIQUE_AMONG_SIBLINGS,
      params: { slug },
    },
  );
}
