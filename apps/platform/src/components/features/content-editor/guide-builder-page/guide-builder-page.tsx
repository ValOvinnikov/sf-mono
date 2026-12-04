import { GuideBuilderView } from '@platform/components/features/content-editor/guide-builder-view';
import {
  GUIDE_SEARCH_PARAM,
  type TGuideSearchParams,
} from '@platform/constants/guide';
import { loadGuide } from '@platform/server/content-editor/load-guide';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import { firstSearchParam } from '@platform/utils/list-search-param/list-search-param';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { notFound } from 'next/navigation';

export type TGuideBuilderPageProps = {
  tenant: TPlatformTenant;
  guideId: string;
  pagesPath: string;
  search: TGuideSearchParams;
};

export const GuideBuilderPage = async ({
  tenant,
  guideId,
  pagesPath,
  search,
}: TGuideBuilderPageProps) => {
  const [guide, siteColorMode] = await Promise.all([
    loadGuide(tenant, guideId, pagesPath),
    loadSiteColorMode(tenant.id),
  ]);

  if (!guide) {
    notFound();
  }

  return (
    <GuideBuilderView
      target={{
        tenantId: tenant.id,
        listPath: pagesPath,
        isArchived: tenant.isArchived,
      }}
      guide={guide}
      chosenPageId={firstSearchParam(search[GUIDE_SEARCH_PARAM.PAGE])}
      siteColorMode={siteColorMode}
    />
  );
};
