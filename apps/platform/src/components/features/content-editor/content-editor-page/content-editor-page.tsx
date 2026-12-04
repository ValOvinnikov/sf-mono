import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import { PageEditorPage } from '@platform/components/features/content-editor/page-editor-page';
import { PostEditorView } from '@platform/components/features/content-editor/post-editor-view';
import { TranslationMissing } from '@platform/components/features/content-editor/translation-missing';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_EDITOR_VIEW,
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadPageTranslations } from '@platform/server/content/load-page-translations';
import { loadPostEditorSetup } from '@platform/server/content/load-post-editor-setup';
import { openPageTranslation } from '@platform/server/content/open-page-translation';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { bindContentEditorActions } from '@platform/server/content-editor/bind-content-editor-actions';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { loadContentTitle } from '@platform/server/content-editor/load-content-title';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import { loadSiteCurrency } from '@platform/server/content-editor/load-site-currency';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import {
  contentLanguageTag,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import type { TSearchParam } from '@shinefold/config/types';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

export type TContentEditorPageProps = {
  context: TTenantMembershipContext;
  section: TEditableContentSection;
  documentId: string;
  listPath: string;
  listHref: string;
  previewHref: string;
  language: TSearchParam;
};

export const ContentEditorPage = async ({
  context: membership,
  section,
  documentId,
  listPath,
  listHref,
  previewHref,
  language,
}: TContentEditorPageProps) => {
  const { tenant } = membership;
  const { id, primaryDomain, archivedAt } = tenant;
  const { view } = CONTENT_SECTION_EDITORS[section];
  const isPost = view === CONTENT_EDITOR_VIEW.POST;
  const [
    { loaded, referencedDocuments, translations },
    context,
    siteCurrency,
    tNavSections,
    tContentEditor,
    postSetup,
  ] = await Promise.all([
    loadContentEditorDocument(id, section, documentId).then(async (entry) => {
      const [referencedDocuments, translations] = await Promise.all([
        loadReferencedDocuments(tenant, entry.document),
        loadPageTranslations(tenant, entry.document),
      ]);
      return { loaded: entry, referencedDocuments, translations };
    }),
    buildContentModelContext(tenant),
    loadSiteCurrency(id),
    getTranslations('navSections'),
    getTranslations('contentEditor'),
    isPost ? loadPostEditorSetup(tenant, documentId) : undefined,
  ]);
  const languageState = {
    ...resolveContentLanguageState(
      membership,
      language,
      translations?.language,
    ),
    versionStates: translations?.states,
  };
  const languageTag = contentLanguageTag(languageState);
  const setup = {
    context,
    references: { tenantId: id, documents: referencedDocuments },
    site: { address: primaryDomain, currency: siteCurrency },
  };
  const back = {
    href: withContentLanguageParam(listHref, languageTag),
    label:
      section === CONTENT_SECTION.SITE_DETAILS
        ? tNavSections('contentMore')
        : contentSectionName(tContentEditor, section),
  };
  const translationState =
    translations &&
    openPageTranslation(translations, languageState, (versionId) =>
      contentDocumentHref(listPath, versionId),
    );
  const viewProps = {
    loaded,
    actions: bindContentEditorActions(id, section, documentId, listHref),
    setup,
    archivedAt,
    links: { back, preview: previewHref },
  };
  const inLanguage = (editor: ReactNode) => (
    <ContentLanguageProvider value={languageState}>
      {editor}
    </ContentLanguageProvider>
  );

  if (translations && translationState) {
    return inLanguage(
      <TranslationMissing
        title={await loadContentTitle(
          contentDocumentTitle(loaded.document, translations.language),
          loaded.document._type,
        )}
        source={{
          tenantId: id,
          section,
          documentId,
          language: translations.language,
        }}
        state={translationState}
        isArchived={Boolean(archivedAt)}
        back={back}
      />,
    );
  }

  if (postSetup) {
    return inLanguage(<PostEditorView {...viewProps} {...postSetup} />);
  }

  if (view === CONTENT_EDITOR_VIEW.STANDARD) {
    return inLanguage(<ContentEditorView {...viewProps} />);
  }

  return inLanguage(
    <PageEditorPage
      tenant={tenant}
      section={section}
      documentId={documentId}
      listPath={listPath}
      languageTag={languageTag}
      viewProps={viewProps}
    />,
  );
};
