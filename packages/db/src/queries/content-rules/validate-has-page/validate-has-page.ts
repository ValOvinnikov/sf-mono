import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import { TAXONOMY_PAGES } from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { listContentDocumentReferrers } from '@shinefold/db/queries/content-documents/list-content-document-referrers';
import {
  reportWhen,
  type TContentRuleProblem,
} from '@shinefold/db/queries/content-rules/content-rule-check';
import { getCurrentDocument } from '@shinefold/db/queries/content-rules/current-documents';
import { readReferenceId } from '@shinefold/db/queries/content-rules/document-fields';
import { toPublishedId } from '@shinefold/utils/sanity-document-id';

export async function validateHasPage(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const taxonomyPage = TAXONOMY_PAGES.find(
    ({ termType }) => termType === document._type,
  );

  if (!taxonomyPage) return [];

  const { pageType, termField } = taxonomyPage;
  const termId = toPublishedId(document._id);
  const pageIds = await listContentDocumentReferrers(
    tenantId,
    termId,
    CONTENT_COPY.DRAFT,
    pageType,
  );
  const pages = await Promise.all(
    pageIds.map((pageId) => getCurrentDocument(tenantId, pageId)),
  );

  return reportWhen(
    !pages.some((page) => readReferenceId(page?.[termField]) === termId),
    { path: [], code: CONTENT_LOOKUP_RULE.TERM_HAS_PAGE, params: {} },
  );
}
