import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import { LinkDocumentForm } from '@platform/components/features/content-editor/link-document-form';
import { NavigationEditorPage } from '@platform/components/features/content-editor/navigation-editor-page';
import { PageEditorPage } from '@platform/components/features/content-editor/page-editor-page';
import { PostEditorPage } from '@platform/components/features/content-editor/post-editor-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_EDITOR_VIEW,
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadPostEditorSetup } from '@platform/server/content/load-post-editor-setup';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { bindContentEditorActions } from '@platform/server/content-editor/bind-content-editor-actions';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadEditorDocument } from '@platform/server/content-editor/load-editor-document';
import { loadSiteCurrency } from '@platform/server/content-editor/load-site-currency';
import { backListSection } from '@platform/utils/content-editor-section/content-editor-section';
import {
  contentLanguageTag,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import type { TSearchParam } from '@shinefold/config/types';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { loadTranslationMissing } from './load-translation-missing';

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
  const {
    tenant,
    viewer: { canManage },
  } = membership;
  const { id, primaryDomain, archivedAt } = tenant;
  const { view } = CONTENT_SECTION_EDITORS[section];
  const isPost = view === CONTENT_EDITOR_VIEW.POST;
  const [
    { loaded, referencedDocuments, translations, linkPageLanguages },
    context,
    siteCurrency,
    tNavSections,
    tContentEditor,
    post,
  ] = await Promise.all([
    loadEditorDocument(tenant, section, documentId),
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
  const list = withContentLanguageParam(listHref, languageTag);
  const backSection = backListSection(section);
  const back = backSection && {
    href: list,
    label:
      backSection === CONTENT_SECTION.MORE
        ? tNavSections('contentMore')
        : contentSectionName(tContentEditor, backSection),
  };
  const viewProps = {
    loaded,
    actions: bindContentEditorActions(id, section, documentId, listHref),
    setup,
    archivedAt,
    links: { list, back, preview: previewHref },
  };
  const inLanguage = (editor: ReactNode) => (
    <ContentLanguageProvider value={languageState}>
      <ContentViewerProvider value={{ canManage }}>
        {editor}
      </ContentViewerProvider>
    </ContentLanguageProvider>
  );

  const translationMissing = await loadTranslationMissing({
    translations,
    languageState,
    document: loaded.document,
    source: { tenantId: id, section, documentId },
    listPath,
    isArchived: Boolean(archivedAt),
    back,
  });
  if (translationMissing) return inLanguage(translationMissing);

  if (post) {
    return inLanguage(
      <PostEditorPage tenant={tenant} viewProps={viewProps} post={post} />,
    );
  }

  if (view === CONTENT_EDITOR_VIEW.STANDARD) {
    return inLanguage(
      <ContentEditorView {...viewProps}>
        {loaded.document._type === LINK_DOCUMENT_TYPE ? (
          <LinkDocumentForm initial={linkPageLanguages} />
        ) : undefined}
      </ContentEditorView>,
    );
  }

  if (view === CONTENT_EDITOR_VIEW.NAVIGATION) {
    return inLanguage(
      <NavigationEditorPage tenant={tenant} viewProps={viewProps} />,
    );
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
