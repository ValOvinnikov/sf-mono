import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import {
  readReferenceId,
  readReferenceMembers,
} from '@platform/utils/reference-value/reference-value';
import { MODULES_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import type {
  TContentDocumentListRow,
  TContentDocumentUses,
} from '@shinefold/db/queries/content-documents';
import { hasArrayGotItems, isOneOf } from '@shinefold/utils/primitives';
import { groupBy, isDefined, mapValues, unique, values } from 'remeda';

export const SECTION_HOLDER_TYPES = [
  ...CONTENT_SECTION_EDITORS[CONTENT_SECTION.PAGES].types,
  ...CONTENT_SECTION_EDITORS[CONTENT_SECTION.POSTS].types,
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
  holderTypes: readonly string[] = SECTION_HOLDER_TYPES,
): TContentDocumentListRow[][] =>
  values(
    groupBy(
      [...referrers, ...templatePages].filter(
        ({ id, type }) => isOneOf(holderTypes, type) && !ownIds.has(id),
      ),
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
  const moduleIds = unique(
    readReferenceMembers(document[MODULES_FIELD])
      .map(readReferenceId)
      .filter(isDefined),
  );

  if (!hasArrayGotItems(moduleIds)) {
    return {};
  }

  const [uses, ownIds] = await Promise.all([
    listModuleUses(tenantId, moduleIds),
    loadOwnIds(tenantId, document._id),
  ]);

  return countPageUses(uses, ownIds);
};
