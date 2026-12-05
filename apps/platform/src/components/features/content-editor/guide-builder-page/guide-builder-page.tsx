import {
  GuideBuilderView,
  GuidePublishProvider,
} from '@platform/components/features/content-editor/guide-builder-view';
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
import {
  offeredContentLanguages,
  resolveContentLanguageState,
} from '@platform/server/content/resolve-content-language-state';
import { loadContentTitle } from '@platform/server/content-editor/load-content-title';
import { loadGuide } from '@platform/server/content-editor/load-guide';
import { loadGuidePage } from '@platform/server/content-editor/load-guide-page';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import {
  requestedContentLanguage,
  type TContentLanguageSearchParams,
} from '@platform/utils/content-language-param/content-language-param';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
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
  const {
    id: tenantId,
    locale,
    additionalLocales,
    isArchived,
    archivedAt,
  } = tenant;
  const [guide, siteColorMode] = await Promise.all([
    loadGuide(
      tenant,
      guideId,
      pagesPath,
      requestedContentLanguage(
        search.language,
        offeredContentLanguages(tenant).offered,
      ),
    ),
    loadSiteColorMode(tenantId),
  ]);

  if (!guide) {
    notFound();
  }

  const { id, type, title, language } = guide;
  const guideLanguage = contentRowLanguage(language, locale);
  const translations = await loadPageTranslations(tenant, {
    _id: id,
    _type: type,
    language,
  });
  const languageState = {
    ...resolveContentLanguageState(context, search.language, guideLanguage),
    versionStates: translations?.states,
  };
  const { current, offered } = languageState;

  if (guideLanguage !== current && offered.includes(guideLanguage)) {
    return (
      <ContentLanguageProvider value={languageState}>
        <TranslationMissing
          title={await loadContentTitle(title, type)}
          source={{
            tenantId,
            section: CONTENT_SECTION.PAGES,
            documentId: id,
            language: guideLanguage,
          }}
          state={translations?.states[current] ?? TRANSLATION_STATE.MISSING}
          archivedAt={archivedAt}
        />
      </ContentLanguageProvider>
    );
  }

  const top = await loadGuidePage(tenantId, locale, id);

  if (!top) {
    notFound();
  }

  return (
    <ContentLanguageProvider value={languageState}>
      <GuidePublishProvider>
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
      </GuidePublishProvider>
    </ContentLanguageProvider>
  );
};
