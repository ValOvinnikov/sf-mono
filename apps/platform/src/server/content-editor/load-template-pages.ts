import 'server-only';

import { NO_IDS } from '@platform/constants/content-editor';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import { documentTitlePathsByType } from '@platform/server/content-editor/list-content-rows';
import {
  otherPageGroups,
  TEMPLATE_PLACES,
  placeTypesOf,
} from '@platform/server/content-editor/load-module-section-uses';
import { representativePage } from '@platform/server/content-editor/module-uses';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

export const loadTemplatePageGroups = async (
  tenantId: string,
  templateIds: string[],
) => {
  const uses = await queries.contentDocuments.listContentDocumentUses(
    tenantId,
    templateIds,
    CONTENT_COPY.DRAFT,
    documentTitlePathsByType(placeTypesOf(TEMPLATE_PLACES)),
  );

  return (templateId: string) => {
    const use = uses[templateId];

    return use ? otherPageGroups(use, NO_IDS, TEMPLATE_PLACES) : [];
  };
};

export const loadTemplatePages = async (
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>,
  templateId: string,
): Promise<TSharedChangePage[]> => {
  const pageGroupsOf = await loadTemplatePageGroups(tenant.id, [templateId]);

  return pageGroupsOf(templateId).flatMap((group) =>
    representativePage(group, tenant),
  );
};
