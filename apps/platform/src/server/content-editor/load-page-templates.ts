import 'server-only';

import {
  TEMPLATE_KIND_TYPES,
  type TTemplateKindType,
} from '@platform/constants/template-kinds';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { loadOwnIds } from '@platform/server/content-editor/load-module-section-uses';
import { loadTemplatePageGroups } from '@platform/server/content-editor/load-template-pages';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import { templateTypeOf } from '@platform/utils/template-type-of/template-type-of';
import { HERO_FIELD } from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasLength, isOneOf } from '@shinefold/utils/primitives';
import { indexBy, sortBy } from 'remeda';

export type TPageTemplateChoice = {
  id: string;
  title: TMaybeUndefined<string>;
  useCount: number;
  otherPageCount: number;
  hasHero: boolean;
};

type TPageTemplatesOfKind = {
  type: TTemplateKindType;
  templates: (TPageTemplateChoice & { sectionIds: string[] })[];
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

  const ids = rows.map(({ id }) => id);
  const [pageGroupsOf, ownIds, entries] = await Promise.all([
    loadTemplatePageGroups(tenant.id, ids),
    loadOwnIds(tenant.id, page._id),
    queries.contentDocuments.getContentDocuments(
      tenant.id,
      ids,
      CONTENT_COPY.DRAFT,
    ),
  ]);
  const documentById = indexBy(
    entries.map(({ document }) => document),
    ({ _id }) => _id,
  );
  const templates = rows.map(({ id, title }) => {
    const pageGroups = pageGroupsOf(id);
    const document = documentById[id];

    return {
      id,
      title: contentTitleText(title, tenant.locale),
      useCount: pageGroups.length,
      otherPageCount: pageGroups.filter(
        (group) => !group.some((row) => ownIds.has(row.id)),
      ).length,
      hasHero: Boolean(readReferenceId(document?.[HERO_FIELD])),
      sectionIds: document ? sectionMembers(document).map(({ id }) => id) : [],
    };
  });

  return {
    type,
    templates: sortBy(templates, [({ useCount }) => useCount, 'desc']),
  };
};
