import { ContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form';
import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import { LinkPageLanguagesNote } from '@platform/components/features/content-editor/link-page-languages-note';
import { PageEditorPage } from '@platform/components/features/content-editor/page-editor-page';
import { PostEditorView } from '@platform/components/features/content-editor/post-editor-view';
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
import { loadContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { loadLinkPageLanguages } from '@platform/server/content-editor/load-link-page-languages';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import { loadSiteCurrency } from '@platform/server/content-editor/load-site-currency';
import {
  contentLanguageTag,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import {
  INTERNAL_REFERENCE_FIELD,
  LINK_DOCUMENT_TYPE,
} from '@platform/utils/link-document-type/link-document-type';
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
  const {
    tenant,
    viewer: { canManage },
  } = membership;
  const { id, primaryDomain, archivedAt } = tenant;
  const { view } = CONTENT_SECTION_EDITORS[section];
  const isPost = view === CONTENT_EDITOR_VIEW.POST;
  const languageState = resolveContentLanguageState(membership, language);
  const [
    { loaded, referencedDocuments, linkPageLanguages },
    context,
    siteCurrency,
    tNavSections,
    tContentEditor,
    postSetup,
  ] = await Promise.all([
    loadContentEditorDocument(id, section, documentId).then(async (entry) => {
      const referenced = await loadReferencedDocuments(tenant, entry.document);

      return {
        loaded: entry,
        referencedDocuments: referenced,
        linkPageLanguages: await loadLinkPageLanguages(
          tenant,
          entry.document,
          referenced,
          languageState.offered,
        ),
      };
    }),
    buildContentModelContext(tenant),
    loadSiteCurrency(id),
    getTranslations('navSections'),
    getTranslations('contentEditor'),
    isPost ? loadPostEditorSetup(tenant, documentId) : undefined,
  ]);
  const languageTag = contentLanguageTag(languageState);
  const setup = {
    context,
    references: { tenantId: id, documents: referencedDocuments },
    site: { address: primaryDomain, currency: siteCurrency },
  };
  const viewProps = {
    loaded,
    actions: bindContentEditorActions(id, section, documentId, listHref),
    setup,
    archivedAt,
    links: {
      back: {
        href: withContentLanguageParam(listHref, languageTag),
        label:
          section === CONTENT_SECTION.SITE_DETAILS
            ? tNavSections('contentMore')
            : contentSectionName(tContentEditor, section),
      },
      preview: previewHref,
    },
  };
  const inLanguage = (editor: ReactNode) => (
    <ContentLanguageProvider value={languageState}>
      <ContentViewerProvider value={{ canManage }}>
        {editor}
      </ContentViewerProvider>
    </ContentLanguageProvider>
  );

  if (postSetup) {
    return inLanguage(<PostEditorView {...viewProps} {...postSetup} />);
  }

  if (view === CONTENT_EDITOR_VIEW.STANDARD) {
    return inLanguage(
      <ContentEditorView {...viewProps}>
        {loaded.document._type === LINK_DOCUMENT_TYPE ? (
          <ContentDocumentForm
            afterField={{
              [INTERNAL_REFERENCE_FIELD]: (
                <LinkPageLanguagesNote initial={linkPageLanguages} />
              ),
            }}
          />
        ) : undefined}
      </ContentEditorView>,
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
