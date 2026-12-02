import type { SanityDocument } from '@sanity/client';
import {
  STARTER_DOCUMENT_ID_PREFIX,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { getTenantById } from '@shinefold/db/queries/tenants';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { okResult, type TResult } from '@shinefold/utils/result';
import { REVISION_LOCK_PSEUDO_FIELD } from '@worker/constants/sample-content';
import { listEditedIds } from '@worker/utils/sample-content/edited-samples';
import { planSampleContentRemoval } from '@worker/utils/sample-content/plan-sample-content-removal';
import { removePostgresSampleContent } from '@worker/utils/sample-content/remove-postgres-sample-content';
import {
  type TRemoveSampleContentResult,
  toRemovalResult,
} from '@worker/utils/sample-content/sample-content-removal-result';
import { fromSanityDocument } from '@worker/utils/sample-content/sample-document';
import { createTenantWriteClient } from '@worker/utils/tenant-content/tenant-write-client';

const STARTER_DOCUMENTS_QUERY = `*[_id in path("${STARTER_DOCUMENT_ID_PREFIX}**")]`;
const PENDING_STARTER_IDS_QUERY = `*[_id in path("drafts.${STARTER_DOCUMENT_ID_PREFIX}**") || _id in path("versions.*.${STARTER_DOCUMENT_ID_PREFIX}**")]._id`;
// Whole documents: a reference can sit in any field, and the planner walks them all.
const REFERRERS_QUERY = '*[references($ids) && !(_id in $ids)]';

async function removeSanitySampleContent(
  tenantId: string,
  locale: TLocaleIsoCode,
): Promise<TRemoveSampleContentResult> {
  const client = await createTenantWriteClient(tenantId);
  const [starterDocuments, pendingIds] = await Promise.all([
    client.fetch<SanityDocument[]>(STARTER_DOCUMENTS_QUERY),
    client.fetch<string[]>(PENDING_STARTER_IDS_QUERY),
  ]);
  const referrers = await client.fetch<SanityDocument[]>(REFERRERS_QUERY, {
    ids: starterDocuments.map(({ _id }) => _id),
  });
  const plan = planSampleContentRemoval({
    starterDocuments: starterDocuments.map(fromSanityDocument),
    editedIds: listEditedIds(starterDocuments, pendingIds),
    referrers: referrers.map(fromSanityDocument),
    locale,
  });
  const { removals, unlinks } = plan;

  if (hasArrayGotItems(removals)) {
    const transaction = client.transaction();
    for (const { documentId, revision, field, keys } of unlinks) {
      transaction.patch(documentId, {
        ifRevisionID: revision,
        unset: keys.map((key) => `${field}[_key=="${key}"]`),
      });
    }
    for (const { documentId, revision } of removals) {
      transaction.patch(documentId, {
        ifRevisionID: revision,
        unset: [REVISION_LOCK_PSEUDO_FIELD],
      });
      transaction.delete(documentId);
    }
    await transaction.commit();
  }

  return toRemovalResult(plan);
}

export async function removeSampleContent(
  tenantId: string,
): Promise<TResult<TRemoveSampleContentResult, undefined>> {
  const tenant = await getTenantById(tenantId);
  if (!tenant) throw new Error(`Tenant "${tenantId}" does not exist.`);
  const { contentSource, locale } = tenant;

  return isPostgresContentSource(contentSource)
    ? removePostgresSampleContent(tenantId, locale)
    : okResult(await removeSanitySampleContent(tenantId, locale));
}
