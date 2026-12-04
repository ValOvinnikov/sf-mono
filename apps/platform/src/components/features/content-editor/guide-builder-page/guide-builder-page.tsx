import { GuideBuilderView } from '@platform/components/features/content-editor/guide-builder-view';
import {
  GUIDE_SEARCH_PARAM,
  type TGuideSearchParams,
} from '@platform/constants/guide';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { loadGuide } from '@platform/server/content-editor/load-guide';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import { firstSearchParam } from '@platform/utils/list-search-param/list-search-param';
import { notFound } from 'next/navigation';

export type TGuideBuilderPageProps = {
  context: TTenantMembershipContext;
  guideId: string;
  pagesPath: string;
  search: TGuideSearchParams & TContentLanguageSearchParams;
};

export const GuideBuilderPage = async ({
  context,
  guideId,
  pagesPath,
  search,
}: TGuideBuilderPageProps) => {
  const { tenant } = context;
  const languageState = resolveContentLanguageState(context, search.language);
  const [guide, siteColorMode] = await Promise.all([
    loadGuide(tenant, guideId, pagesPath, languageState.current),
    loadSiteColorMode(tenant.id),
  ]);

  if (!guide) {
    notFound();
  }

  return (
    <ContentLanguageProvider value={languageState}>
      <GuideBuilderView
        key={guide.id}
        target={{
          tenantId: tenant.id,
          listPath: pagesPath,
          isArchived: tenant.isArchived,
        }}
        guide={guide}
        chosenPageId={firstSearchParam(search[GUIDE_SEARCH_PARAM.PAGE])}
        siteColorMode={siteColorMode}
      />
    </ContentLanguageProvider>
  );
};
