import 'server-only';

import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { pageFamilyOf } from '@platform/server/content-editor/load-page-family';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import { isGuideTop } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TPageListRow } from '@shinefold/db/queries/content-documents/list-page-rows';

const isGuideListRow = (
  row: TMaybeUndefined<TPageListRow>,
): row is TPageListRow =>
  row?.type === ADDED_PAGE_TYPE && row.hasSectionNavigation;

export const loadGuide = async (
  tenant: TPlatformTenant,
  guideId: string,
  pagesPath: string,
  language: TMaybeUndefined<TLocaleIsoCode>,
): Promise<TMaybeUndefined<TPageTreeRow>> => {
  const pageRows = await queries.contentDocuments.listPageRows(tenant.id);
  const opened = pageRows.find(({ id }) => id === guideId);
  if (!isGuideListRow(opened)) {
    return undefined;
  }

  const rowLanguage = (row: TPageListRow) =>
    contentRowLanguage(row.language, tenant.locale);
  const top =
    pageRows.find(
      (row) =>
        isGuideListRow(row) &&
        Boolean(language && opened.translationGroupId) &&
        row.translationGroupId === opened.translationGroupId &&
        rowLanguage(row) === language,
    ) ?? opened;
  const guide = pageFamilyOf(tenant, pageRows, top.id, pagesPath);

  return guide && isGuideTop(guide) ? guide : undefined;
};
