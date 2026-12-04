import 'server-only';

import {
  OWNER_ONLY_SECTION,
  OWNER_ONLY_SECTION_TYPES,
} from '@platform/constants/content-permissions';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import { documentTitlePathsByType } from '@platform/server/content-editor/list-content-rows';
import {
  otherPageGroups,
  SECTION_HOLDER_TYPES,
} from '@platform/server/content-editor/load-module-section-uses';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TContentCopy } from '@shinefold/db/constants';
import type {
  TContentDocumentListRow,
  TContentDocumentUses,
} from '@shinefold/db/queries/content-documents';
import { isOneOf } from '@shinefold/utils/primitives';
import { sortBy, uniqueBy } from 'remeda';

const TEMPLATE_TYPES = OWNER_ONLY_SECTION_TYPES[OWNER_ONLY_SECTION.TEMPLATES];

const NO_OWN_IDS: ReadonlySet<string> = new Set();

export type TModuleUses = {
  pages: TSharedChangePage[];
  templates: TSharedChangePage[];
};

const toUsePlace = (
  { id, type, title }: TContentDocumentListRow,
  language: TLocaleIsoCode,
): TSharedChangePage => ({
  id,
  type,
  title: contentTitleText(title, language),
});

export const toUsePage = (
  rows: readonly TContentDocumentListRow[],
  language: TLocaleIsoCode,
): TSharedChangePage[] => {
  const [row] = sortBy(rows, (candidate) =>
    !candidate.language || candidate.language === language ? 0 : 1,
  );

  return row ? [toUsePlace(row, language)] : [];
};

export const toModuleUses = (
  use: TMaybeUndefined<TContentDocumentUses>,
  language: TLocaleIsoCode,
): TModuleUses => ({
  pages: use
    ? otherPageGroups(use, NO_OWN_IDS).flatMap((group) =>
        toUsePage(group, language),
      )
    : [],
  templates: uniqueBy(
    (use?.referrers ?? []).filter(({ type }) => isOneOf(TEMPLATE_TYPES, type)),
    ({ id }) => id,
  ).map((row) => toUsePlace(row, language)),
});

export const listModulePlaces = (
  tenantId: string,
  moduleIds: string[],
  copy: TContentCopy,
) =>
  queries.contentDocuments.listContentDocumentUses(
    tenantId,
    moduleIds,
    copy,
    documentTitlePathsByType([...SECTION_HOLDER_TYPES, ...TEMPLATE_TYPES]),
  );

export const loadModuleUses = async (
  tenantId: string,
  moduleId: string,
  copy: TContentCopy,
  language: TLocaleIsoCode,
): Promise<TModuleUses> => {
  const uses = await listModulePlaces(tenantId, [moduleId], copy);

  return toModuleUses(uses[moduleId], language);
};
