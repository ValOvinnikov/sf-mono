import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { listContentDocumentReferrers } from '@shinefold/db/queries/content-documents/list-content-document-referrers';
import type { TContentRuleProblem } from '@shinefold/db/queries/content-rules/content-rule-check';
import { getCurrentDocument } from '@shinefold/db/queries/content-rules/current-documents';
import { readReferenceId } from '@shinefold/db/queries/content-rules/document-fields';
import { findTaxonomyPageByTermType } from '@shinefold/db/queries/content-rules/taxonomy-pages';
import { toPublishedId } from '@shinefold/utils/sanity-document-id';

export async function validateHasPage(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const taxonomyPage = findTaxonomyPageByTermType(document._type);

  if (!taxonomyPage) return [];

  const { pageType, termField } = taxonomyPage;
  const termId = toPublishedId(document._id);
  const referrerIds = await listContentDocumentReferrers(
    tenantId,
    termId,
    CONTENT_COPY.DRAFT,
  );
  const referrers = await Promise.all(
    referrerIds.map((referrerId) => getCurrentDocument(tenantId, referrerId)),
  );
  const hasPage = referrers.some(
    (referrer) =>
      referrer?._type === pageType &&
      readReferenceId(referrer[termField]) === termId,
  );

  return hasPage
    ? []
    : [{ path: [], code: CONTENT_LOOKUP_RULE.TERM_HAS_PAGE, params: {} }];
}
