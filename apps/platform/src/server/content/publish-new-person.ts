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
import { errorResult, okResult, type TResult } from '@shinefold/utils';

import { buildNewKindDocument } from './build-new-kind-document';
import { publishNewDocument } from './publish-new-document';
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

  const published = await publishNewDocument(tenant.id, userId, document);
  if (!published) return errorResult(undefined);

  await revalidateContent({
    tenantId: tenant.id,
    operation: SANITY_WEBHOOK_OPERATION.CREATE,
    before: null,
    after: published.after,
  });

  return okResult(id);
};
