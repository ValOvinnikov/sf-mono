import { LinkSetEditorPage } from '@platform/components/features/content-editor/link-set-editor-page';
import { PostEditorPage } from '@platform/components/features/content-editor/post-editor-page';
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
import { isLinkSetSection } from '@platform/utils/content-editor-section/content-editor-section';
import {
  contentLanguageTag,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import type { TSearchParam } from '@shinefold/config/types';
import type { ReactNode } from 'react';

import {
  editorPreviewLinks,
  type TEditorPreviewTarget,
} from './editor-preview-links';
import { loadEditorBack } from './load-editor-back';
import { loadTranslationMissing } from './load-translation-missing';
import { SectionsEditorPage } from './sections-editor-page';
import { StandardEditorView } from './standard-editor-view';

export type TContentEditorPageProps = {
  context: TTenantMembershipContext;
  section: TEditableContentSection;
  documentId: string;
  listPath: string;
  listHref: string;
  previewTarget: TEditorPreviewTarget;
  language: TSearchParam;
};

export const ContentEditorPage = async ({
  context: membership,
  section,
  documentId,
  listPath,
  listHref,
  previewTarget,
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
    post,
  ] = await Promise.all([
    loadEditorDocument(tenant, section, documentId),
    buildContentModelContext(tenant),
    loadSiteCurrency(id),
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
  const back = await loadEditorBack(section, list);
  const viewProps = {
    loaded,
    actions: bindContentEditorActions(id, section, documentId, listHref),
    setup,
    archivedAt,
    links: { list, back, ...editorPreviewLinks(previewTarget, documentId) },
  };
  const inLanguage = (editor: ReactNode) => (
    <ContentLanguageProvider value={languageState}>
      <ContentViewerProvider
        value={{ canManage, isArchived: tenant.isArchived }}
      >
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
    archivedAt,
    back,
  });
  if (translationMissing) return inLanguage(translationMissing);

  if (post) {
    return inLanguage(
      <PostEditorPage
        tenant={tenant}
        listPath={listPath}
        viewProps={viewProps}
        post={post}
      />,
    );
  }

  if (view === CONTENT_EDITOR_VIEW.STANDARD) {
    return inLanguage(
      <StandardEditorView
        viewProps={viewProps}
        linkPageLanguages={linkPageLanguages}
      />,
    );
  }

  if (isLinkSetSection(section)) {
    return inLanguage(
      <LinkSetEditorPage
        tenant={tenant}
        section={section}
        viewProps={viewProps}
      />,
    );
  }

  return inLanguage(
    <SectionsEditorPage
      view={view}
      page={{ tenant, section, documentId, listPath, languageTag, viewProps }}
      language={languageState.current}
      previewBasePath={previewTarget.basePath}
    />,
  );
};
