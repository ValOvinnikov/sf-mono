import 'server-only';

import { NO_IDS } from '@platform/constants/content-editor';
import {
  OWNER_ONLY_SECTION,
  OWNER_ONLY_SECTION_TYPES,
} from '@platform/constants/content-permissions';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import { documentTitlePathsByType } from '@platform/server/content-editor/list-content-rows';
import {
  listModuleUses,
  otherPageGroups,
  SECTION_PLACES,
  placeTypesOf,
} from '@platform/server/content-editor/load-module-section-uses';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TContentCopy } from '@shinefold/db/constants';
import type {
  TContentDocumentListRow,
  TContentDocumentUses,
} from '@shinefold/db/queries/content-documents';
import { isOneOf } from '@shinefold/utils/primitives';
import { sortBy, uniqueBy } from 'remeda';

const TEMPLATE_TYPES = OWNER_ONLY_SECTION_TYPES[OWNER_ONLY_SECTION.TEMPLATES];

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

export const representativePage = (
  rows: readonly TContentDocumentListRow[],
  { locale }: Pick<TPlatformTenant, 'locale'>,
): TSharedChangePage[] => {
  const [row] = sortBy(rows, ({ language }) =>
    !language || language === locale ? 0 : 1,
  );

  return row ? [toUsePlace(row, locale)] : [];
};

export const toModuleUses = (
  use: TMaybeUndefined<TContentDocumentUses>,
  language: TLocaleIsoCode,
): TModuleUses => ({
  pages: use
    ? otherPageGroups(use, NO_IDS).flatMap((group) =>
        representativePage(group, { locale: language }),
      )
    : [],
  templates: uniqueBy(
    (use?.referrers ?? []).filter(({ type }) => isOneOf(TEMPLATE_TYPES, type)),
    ({ id }) => id,
  ).map((row) => toUsePlace(row, language)),
});

export const MODULE_PLACE_TITLE_PATHS = documentTitlePathsByType([
  ...placeTypesOf(SECTION_PLACES),
  ...TEMPLATE_TYPES,
]);

export const loadModuleUses = async (
  tenantId: string,
  moduleId: string,
  copy: TContentCopy,
  language: TLocaleIsoCode,
): Promise<TModuleUses> => {
  const uses = await listModuleUses(
    tenantId,
    [moduleId],
    copy,
    MODULE_PLACE_TITLE_PATHS,
  );

  return toModuleUses(uses[moduleId], language);
};
