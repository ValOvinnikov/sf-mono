import { GuideBuilderView } from '@platform/components/features/content-editor/guide-builder-view';
import { TranslationMissing } from '@platform/components/features/content-editor/translation-missing';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { TRANSLATION_STATE } from '@platform/constants/content-language';
import {
  GUIDE_SEARCH_PARAM,
  type TGuideSearchParams,
} from '@platform/constants/guide';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadPageTranslations } from '@platform/server/content/load-page-translations';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { loadContentTitle } from '@platform/server/content-editor/load-content-title';
import { loadGuide } from '@platform/server/content-editor/load-guide';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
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
  const { current, ...languages } = resolveContentLanguageState(
    context,
    search.language,
  );
  const [guide, siteColorMode] = await Promise.all([
    loadGuide(tenant, guideId, pagesPath, current),
    loadSiteColorMode(tenant.id),
  ]);

  if (!guide) {
    notFound();
  }

  const { id, type, title, language } = guide;
  const guideLanguage = contentRowLanguage(language, tenant.locale);
  const translations = await loadPageTranslations(tenant, {
    _id: id,
    _type: type,
    language,
  });
  const languageState = {
    ...languages,
    current,
    versionStates: translations?.states,
  };

  if (guideLanguage !== current && languages.offered.includes(guideLanguage)) {
    return (
      <ContentLanguageProvider value={languageState}>
        <TranslationMissing
          title={await loadContentTitle(title, type)}
          source={{
            tenantId: tenant.id,
            section: CONTENT_SECTION.PAGES,
            documentId: id,
            language: guideLanguage,
          }}
          state={translations?.states[current] ?? TRANSLATION_STATE.MISSING}
          isArchived={tenant.isArchived}
        />
      </ContentLanguageProvider>
    );
  }

  return (
    <ContentLanguageProvider value={languageState}>
      <GuideBuilderView
        key={guide.id}
        tenantId={tenant.id}
        guide={guide}
        chosenPageId={firstSearchParam(search[GUIDE_SEARCH_PARAM.PAGE])}
        siteColorMode={siteColorMode}
      />
    </ContentLanguageProvider>
  );
};
