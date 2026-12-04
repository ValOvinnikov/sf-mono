import { GuideBuilderView } from '@platform/components/features/content-editor/guide-builder-view';
import {
  GUIDE_SEARCH_PARAM,
  type TGuideSearchParams,
} from '@platform/constants/guide';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { loadGuide } from '@platform/server/content-editor/load-guide';
import { loadGuidePage } from '@platform/server/content-editor/load-guide-page';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import { firstSearchParam } from '@platform/utils/list-search-param/list-search-param';
import { isLocaleIsoCode } from '@shinefold/config/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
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
  const { id: tenantId, locale, additionalLocales, isArchived } = tenant;
  const languageState = resolveContentLanguageState(context, search.language);
  const [guide, siteColorMode] = await Promise.all([
    loadGuide(tenant, guideId, pagesPath, languageState.current),
    loadSiteColorMode(tenantId),
  ]);
  const top = guide && (await loadGuidePage(tenantId, locale, guide.id));

  if (!guide || !top) {
    notFound();
  }

  const { language } = guide;

  return (
    <ContentLanguageProvider value={languageState}>
      <GuideBuilderView
        key={`${guide.id}:${top.loaded.revision}`}
        target={{
          tenantId,
          listPath: pagesPath,
          isArchived,
        }}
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
      />
    </ContentLanguageProvider>
  );
};
