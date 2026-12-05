import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import type {
  TContentDocumentListRow,
  TContentDocumentUses,
} from '@shinefold/db/queries/content-documents';
import { hasArrayGotItems, isOneOf } from '@shinefold/utils/primitives';
import { groupBy, mapValues, values } from 'remeda';

export type TUsePlaces = {
  direct: readonly string[];
  viaTemplate: readonly string[];
};

const PAGE_TYPES = CONTENT_SECTION_EDITORS[CONTENT_SECTION.PAGES].types;

export const SECTION_PLACES: TUsePlaces = {
  direct: CONTENT_SECTION_EDITORS[CONTENT_SECTION.POSTS].types,
  viaTemplate: PAGE_TYPES,
};

export const TEMPLATE_PLACES: TUsePlaces = {
  direct: PAGE_TYPES,
  viaTemplate: [],
};

export const placeTypesOf = ({ direct, viaTemplate }: TUsePlaces) => [
  ...direct,
  ...viaTemplate,
];

export const loadOwnIds = async (
  tenantId: string,
  documentId: string,
): Promise<ReadonlySet<string>> => {
  const translations =
    await queries.contentDocuments.listContentDocumentTranslations(
      tenantId,
      documentId,
    );

  return new Set([documentId, ...translations.map(({ id }) => id)]);
};

export const otherPageGroups = (
  { referrers, templatePages }: TContentDocumentUses,
  ownIds: ReadonlySet<string>,
  { direct, viaTemplate }: TUsePlaces = SECTION_PLACES,
): TContentDocumentListRow[][] =>
  values(
    groupBy(
      [
        ...referrers.filter(({ type }) => isOneOf(direct, type)),
        ...templatePages.filter(
          ({ templateId, type }) =>
            !ownIds.has(templateId) && isOneOf(viaTemplate, type),
        ),
      ].filter(({ id }) => !ownIds.has(id)),
      ({ id, translationGroupId }) => translationGroupId ?? id,
    ),
  );

export const countPageUses = (
  uses: Record<string, TContentDocumentUses>,
  ownIds: ReadonlySet<string>,
): Record<string, number> =>
  mapValues(uses, (use) => otherPageGroups(use, ownIds).length);

export const listModuleUses = (
  tenantId: string,
  moduleIds: string[],
  copy: TContentCopy = CONTENT_COPY.DRAFT,
  titlePathByType: Record<string, string> = {},
) =>
  queries.contentDocuments.listContentDocumentUses(
    tenantId,
    moduleIds,
    copy,
    titlePathByType,
  );

export const loadModuleSectionUses = async (
  tenantId: string,
  document: TContentDocument,
): Promise<Record<string, number>> => {
  const moduleIds = sectionMembers(document).map(({ id }) => id);

  if (!hasArrayGotItems(moduleIds)) {
    return {};
  }

  const [uses, ownIds] = await Promise.all([
    listModuleUses(tenantId, moduleIds),
    loadOwnIds(tenantId, document._id),
  ]);

  return countPageUses(uses, ownIds);
};
