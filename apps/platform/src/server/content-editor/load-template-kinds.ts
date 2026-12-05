import 'server-only';

import { NO_IDS } from '@platform/constants/content-editor';
import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import {
  documentTitlePathsByType,
  listContentRows,
} from '@platform/server/content-editor/list-content-rows';
import {
  otherPageGroups,
  SECTION_HOLDER_TYPES,
} from '@platform/server/content-editor/load-module-section-uses';
import { representativePage } from '@platform/server/content-editor/module-uses';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TTemplateType } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasLength } from '@shinefold/utils/primitives';
import { sortBy } from 'remeda';

export type TTemplateChoice = {
  id: string;
  title: TMaybeUndefined<string>;
  useCount: number;
};

type TTemplateKind = {
  type: TTemplateType;
  templates: TTemplateChoice[];
};

export type TTemplateKinds = {
  kinds: TTemplateKind[];
  pagesOf: (templateId: string) => TSharedChangePage[];
};

export const loadTemplatePageGroups = async (
  tenantId: string,
  templateIds: string[],
) => {
  const uses = await queries.contentDocuments.listContentDocumentUses(
    tenantId,
    templateIds,
    CONTENT_COPY.DRAFT,
    documentTitlePathsByType(SECTION_HOLDER_TYPES),
  );

  return (templateId: string) => {
    const use = uses[templateId];

    return use ? otherPageGroups(use, NO_IDS) : [];
  };
};

export const loadTemplateKinds = async (
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>,
): Promise<TTemplateKinds> => {
  const { id: tenantId, locale } = tenant;
  const rows = await listContentRows(tenantId, TEMPLATE_KIND_TYPES);
  const pageGroupsOf = await loadTemplatePageGroups(
    tenantId,
    rows.map(({ id }) => id),
  );
  const kinds = TEMPLATE_KIND_TYPES.map((type) => ({
    type,
    templates: sortBy(
      rows
        .filter((row) => row.type === type)
        .map(({ id, title }) => ({
          id,
          title: contentTitleText(title, locale),
          useCount: pageGroupsOf(id).length,
        })),
      [({ useCount }) => useCount, 'desc'],
    ),
  })).filter(({ templates }) => hasLength(templates));

  return {
    kinds,
    pagesOf: (templateId) =>
      pageGroupsOf(templateId).flatMap((group) =>
        representativePage(group, tenant),
      ),
  };
};
