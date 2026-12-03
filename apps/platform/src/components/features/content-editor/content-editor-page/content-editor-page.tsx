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
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import { discardContentChangesAction } from '@platform/server/content/discard-content-changes-action';
import { loadContentDocumentAction } from '@platform/server/content/load-content-document-action';
import { loadContentDraftAction } from '@platform/server/content/load-content-draft-action';
import { moveContentDocumentToTrashAction } from '@platform/server/content/move-content-document-to-trash-action';
import { publishContentAction } from '@platform/server/content/publish-content-action';
import { readPostSendStatusAction } from '@platform/server/content/read-post-send-status-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { sendPostNowAction } from '@platform/server/content/send-post-now-action';
import { unpublishContentAction } from '@platform/server/content/unpublish-content-action';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { loadPageEditor } from '@platform/server/content-editor/load-page-editor';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import { loadSiteCurrency } from '@platform/server/content-editor/load-site-currency';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { getTranslations } from 'next-intl/server';

export type TContentEditorPageProps = {
  tenant: TPlatformTenant;
  section: TEditableContentSection;
  documentId: string;
  listHref: string;
  previewHref: string;
};

export const ContentEditorPage = async ({
  tenant,
  section,
  documentId,
  listHref,
  previewHref,
}: TContentEditorPageProps) => {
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
      revert: {
        unpublish: unpublishContentAction.bind(null, id, section, documentId),
        discardChanges: discardContentChangesAction.bind(
          null,
          id,
          section,
          documentId,
        ),
      },
    },
    setup,
    archivedAt,
    links: {
      back: {
        href: listHref,
        label:
          section === CONTENT_SECTION.SITE_DETAILS
            ? tNavSections('contentMore')
            : contentSectionName(tContentEditor, section),
      },
      preview: previewHref,
    },
  };
  const { view } = CONTENT_SECTION_EDITORS[section];

  if (view === CONTENT_EDITOR_VIEW.POST) {
    return (
      <PostEditorView
        {...viewProps}
        newsletter={{
          readStatus: readPostSendStatusAction.bind(null, id, documentId),
          sendNow: sendPostNowAction.bind(null, id, documentId),
        }}
      />
    );
  }

  if (view === CONTENT_EDITOR_VIEW.STANDARD) {
    return <ContentEditorView {...viewProps} />;
  }

  const [
    { moduleUses, pageAddresses, hasTemplate, templateSections, siteColorMode },
    t,
  ] = await Promise.all([
    loadPageEditor(tenant, loaded.document),
    getTranslations('pageEditor'),
  ]);

  return (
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
    </ContentEditorView>
  );
};
