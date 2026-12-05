import 'server-only';

import {
  TEMPLATE_KIND_TYPES,
  type TTemplateKindType,
} from '@platform/constants/template-kinds';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { loadOwnIds } from '@platform/server/content-editor/load-module-section-uses';
import { loadTemplatePageGroups } from '@platform/server/content-editor/load-template-pages';
import {
  loadTemplateSections,
  type TTemplateSections,
} from '@platform/server/content-editor/load-template-sections';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { templateTypeOf } from '@platform/utils/template-type-of/template-type-of';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { hasLength, isOneOf } from '@shinefold/utils/primitives';
import { sortBy } from 'remeda';

export type TPageTemplateChoice = {
  id: string;
  title: TMaybeUndefined<string>;
  useCount: number;
  otherPageCount: number;
};

type TPageTemplatesOfKind = {
  type: TTemplateKindType;
  templates: (TPageTemplateChoice & {
    sections: TMaybeUndefined<TTemplateSections>;
  })[];
};

export const loadPageTemplates = async (
  tenant: TPlatformTenant,
  page: Pick<TContentDocument, '_id' | '_type'>,
): Promise<TMaybeUndefined<TPageTemplatesOfKind>> => {
  const type = templateTypeOf(page._type);

  if (!isOneOf(TEMPLATE_KIND_TYPES, type)) {
    return undefined;
  }

  const rows = await listContentRows(tenant.id, [type]);

  if (!hasLength(rows)) {
    return undefined;
  }

  const [pageGroupsOf, ownIds, sections] = await Promise.all([
    loadTemplatePageGroups(
      tenant.id,
      rows.map(({ id }) => id),
    ),
    loadOwnIds(tenant.id, page._id),
    Promise.all(rows.map(({ id }) => loadTemplateSections(tenant, id))),
  ]);
  const templates = rows.map(({ id, title }, index) => {
    const pageGroups = pageGroupsOf(id);

    return {
      id,
      title: contentTitleText(title, tenant.locale),
      useCount: pageGroups.length,
      otherPageCount: pageGroups.filter(
        (group) => !group.some((row) => ownIds.has(row.id)),
      ).length,
      sections: sections[index],
    };
  });

  return {
    type,
    templates: sortBy(templates, [({ useCount }) => useCount, 'desc']),
  };
};
