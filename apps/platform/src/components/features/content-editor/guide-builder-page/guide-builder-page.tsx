import { GuideBuilderView } from '@platform/components/features/content-editor/guide-builder-view';
import {
  GUIDE_SEARCH_PARAM,
  type TGuideSearchParams,
} from '@platform/constants/guide';
import { loadGuide } from '@platform/server/content-editor/load-guide';
import { loadGuidePage } from '@platform/server/content-editor/load-guide-page';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import { firstSearchParam } from '@platform/utils/list-search-param/list-search-param';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { isLocaleIsoCode } from '@shinefold/config/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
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
  const { id: tenantId, locale, additionalLocales, isArchived } = tenant;
  const [guide, top, siteColorMode] = await Promise.all([
    loadGuide(tenant, guideId, pagesPath),
    loadGuidePage(tenantId, locale, guideId),
    loadSiteColorMode(tenantId),
  ]);

  if (!guide || !top) {
    notFound();
  }

  const { language } = guide;

  return (
    <GuideBuilderView
      key={top.loaded.revision}
      tenantId={tenantId}
      guide={guide}
      top={top}
      chosenPageId={firstSearchParam(search[GUIDE_SEARCH_PARAM.PAGE])}
      siteColorMode={siteColorMode}
      languages={{
        defaultLanguage: locale,
        shown:
          hasArrayGotItems(additionalLocales) && isLocaleIsoCode(language)
            ? language
            : undefined,
      }}
      isReadOnly={isArchived}
    />
  );
};
