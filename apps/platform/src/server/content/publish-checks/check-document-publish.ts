import 'server-only';

import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { runPublishChecks } from './run-publish-checks';

export const checkDocumentPublish = async (
  tenant: TPlatformTenant,
  documentId: string,
  draft: TContentDocument,
) => {
  const [context, published] = await Promise.all([
    buildContentModelContext(tenant),
    queries.contentDocuments.getContentDocument(
      tenant.id,
      documentId,
      CONTENT_COPY.PUBLISHED,
    ),
  ]);

  return runPublishChecks({ tenantId: tenant.id, documentId, context }, [
    { draft, published: published?.document },
  ]);
};
