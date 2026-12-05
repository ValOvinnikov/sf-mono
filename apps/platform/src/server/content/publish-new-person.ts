import 'server-only';

import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { contentPreviewTitlePath } from '@platform/utils/content-document-title/content-document-title';
import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  CONTENT_TYPE_KIND,
  PERSON_TYPE,
  SANITY_WEBHOOK_OPERATION,
} from '@shinefold/config/constants';
import {
  findContentType,
  type TRuleProblem,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { errorResult, okResult, type TResult } from '@shinefold/utils';

import { buildNewKindDocument } from './build-new-kind-document';
import { recordContentPublished } from './record-content-audit-event';
import { revalidateContent } from './revalidate-content';

export const publishNewPerson = async (
  tenant: TPlatformTenant,
  userId: string,
  name: string,
): Promise<TResult<string, TMaybeUndefined<TRuleProblem>>> => {
  const type = findContentType(PERSON_TYPE);
  if (type?.kind !== CONTENT_TYPE_KIND.DOCUMENT) return errorResult(undefined);

  const id = crypto.randomUUID();
  const [document, context] = await Promise.all([
    buildNewKindDocument({ tenant, userId }, type, id, {
      [contentPreviewTitlePath(PERSON_TYPE)]: name,
    }),
    buildContentModelContext(tenant),
  ]);
  const problem = validateContentDocument(document, context).find(
    isErrorProblem,
  );
  if (problem) return errorResult(problem);

  const saved = await queries.contentDocuments.saveContentDocumentDraft(
    tenant.id,
    document,
    undefined,
    userId,
  );
  if (!saved.ok) return errorResult(undefined);

  const published = await queries.contentDocuments.publishContentDocument(
    tenant.id,
    id,
    saved.data.revision,
    userId,
  );
  if (!published.ok) return errorResult(undefined);

  await revalidateContent({
    tenantId: tenant.id,
    operation: SANITY_WEBHOOK_OPERATION.CREATE,
    before: null,
    after: published.data.after,
  });
  await recordContentPublished(tenant.id, {
    rootId: id,
    documents: [published.data],
    redirects: [],
  });

  return okResult(id);
};
