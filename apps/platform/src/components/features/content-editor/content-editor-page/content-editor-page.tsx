import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import { PageEditorView } from '@platform/components/features/content-editor/page-editor-view';
import { PostEditorView } from '@platform/components/features/content-editor/post-editor-view';
import { TemplateSectionsCard } from '@platform/components/features/content-editor/template-sections-card';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_EDITOR_VIEW,
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import { loadContentDocumentAction } from '@platform/server/content/load-content-document-action';
import { loadContentDraftAction } from '@platform/server/content/load-content-draft-action';
import { moveContentDocumentToTrashAction } from '@platform/server/content/move-content-document-to-trash-action';
import { publishContentAction } from '@platform/server/content/publish-content-action';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { loadPageEditor } from '@platform/server/content-editor/load-page-editor';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import { loadSiteCurrency } from '@platform/server/content-editor/load-site-currency';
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
  listHref: string;
  previewHref: string;
  language: TSearchParam;
};

export const ContentEditorPage = async ({
  context: membership,
  section,
  documentId,
  listHref,
  previewHref,
  language,
}: TContentEditorPageProps) => {
  const { tenant } = membership;
  const { id, primaryDomain, archivedAt } = tenant;
  const [
    { loaded, referencedDocuments },
    context,
    siteCurrency,
    tNavSections,
    tContentEditor,
  ] = await Promise.all([
    loadContentEditorDocument(id, section, documentId).then(async (entry) => ({
      loaded: entry,
      referencedDocuments: await loadReferencedDocuments(
        tenant,
        entry.document,
      ),
    })),
    buildContentModelContext(tenant),
    loadSiteCurrency(id),
    getTranslations('navSections'),
    getTranslations('contentEditor'),
  ]);
  const languageState = resolveContentLanguageState(membership, language);
  const setup = {
    context,
    references: { tenantId: id, documents: referencedDocuments },
    site: { address: primaryDomain, currency: siteCurrency },
  };
  const viewProps = {
    loaded,
    actions: {
      saveDraft: saveContentDraftAction.bind(null, id, section, documentId),
      publishContent: publishContentAction.bind(null, id, section, documentId),
      loadDraft: loadContentDraftAction.bind(null, id, section, documentId),
      createContent: createContentDocumentAction.bind(null, id, section),
      moveToTrash: moveContentDocumentToTrashAction.bind(
        null,
        id,
        section,
        documentId,
      ),
    },
    setup,
    archivedAt,
    links: {
      back: {
        href: withContentLanguageParam(
          listHref,
          contentLanguageTag(languageState),
        ),
        label:
          section === CONTENT_SECTION.SITE_DETAILS
            ? tNavSections('contentMore')
            : contentSectionName(tContentEditor, section),
      },
      preview: previewHref,
    },
  };
  const { view } = CONTENT_SECTION_EDITORS[section];
  const inLanguage = (editor: ReactNode) => (
    <ContentLanguageProvider value={languageState}>
      {editor}
    </ContentLanguageProvider>
  );

  if (view === CONTENT_EDITOR_VIEW.POST) {
    return inLanguage(<PostEditorView {...viewProps} />);
  }

  if (view === CONTENT_EDITOR_VIEW.STANDARD) {
    return inLanguage(<ContentEditorView {...viewProps} />);
  }

  const [
    { moduleUses, pageAddresses, hasTemplate, templateSections, siteColorMode },
    t,
  ] = await Promise.all([
    loadPageEditor(tenant, loaded.document),
    getTranslations('pageEditor'),
  ]);

  return inLanguage(
    <ContentEditorView
      {...viewProps}
      setup={{ ...setup, site: { ...setup.site, pageAddresses } }}
      hasPreviewPane={true}
    >
      <PageEditorView
        moduleUses={moduleUses}
        siteColorMode={siteColorMode}
        inPlaceActions={{
          loadDocument: loadContentDocumentAction.bind(null, id, section),
          saveDraft: saveContentDraftAction.bind(null, id, section),
        }}
        templateSections={
          hasTemplate && (
            <TemplateSectionsCard
              sections={templateSections}
              placement={t('templatePlacement')}
            />
          )
        }
      />
    </ContentEditorView>,
  );
};
