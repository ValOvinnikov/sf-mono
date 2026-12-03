import 'server-only';

import { contentPreviewTitlePath } from '@platform/utils/content-document-title/content-document-title';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  CONTENT_TYPE_KIND,
  PERSON_TYPE,
  SANITY_WEBHOOK_OPERATION,
} from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

import { buildNewKindDocument } from './build-new-kind-document';
import { revalidateContent } from './revalidate-content';

export const publishNewPerson = async (
  tenant: TPlatformTenant,
  userId: string,
  name: string,
): Promise<TMaybeUndefined<string>> => {
  const type = findContentType(PERSON_TYPE);
  if (type?.kind !== CONTENT_TYPE_KIND.DOCUMENT) return undefined;

  const id = crypto.randomUUID();
  const document = await buildNewKindDocument(tenant, type, id, {
    [contentPreviewTitlePath(PERSON_TYPE)]: name,
  });
  const saved = await queries.contentDocuments.saveContentDocumentDraft(
    tenant.id,
    document,
    undefined,
    userId,
  );
  if (!saved.ok) return undefined;

  const published = await queries.contentDocuments.publishContentDocument(
    tenant.id,
    id,
    saved.data.revision,
    userId,
  );
  if (!published.ok) return undefined;

  await revalidateContent({
    tenantId: tenant.id,
    operation: SANITY_WEBHOOK_OPERATION.CREATE,
    before: null,
    after: published.data.after,
  });

  return id;
};
