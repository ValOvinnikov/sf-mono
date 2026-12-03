import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import { PageEditorView } from '@platform/components/features/content-editor/page-editor-view';
import { TemplateSectionsCard } from '@platform/components/features/content-editor/template-sections-card';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_EDITOR_VIEW,
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { publishContentAction } from '@platform/server/content/publish-content-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { loadPageEditor } from '@platform/server/content-editor/load-page-editor';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import { loadSiteCurrency } from '@platform/server/content-editor/load-site-currency';
import {
  contentDocumentHref,
  type TContentSectionHref,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { getTranslations } from 'next-intl/server';

export type TContentEditorPageProps = {
  tenant: TPlatformTenant;
  section: TEditableContentSection;
  documentId: string;
  listHref: string;
  sectionHref: TContentSectionHref;
};

export const ContentEditorPage = async ({
  tenant,
  section,
  documentId,
  listHref,
  sectionHref,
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
  const viewProps = {
    loaded,
    actions: {
      saveDraft: saveContentDraftAction.bind(null, id, section, documentId),
      publishContent: publishContentAction.bind(null, id, section, documentId),
    },
    context,
    references: { tenantId: id, documents: referencedDocuments },
    site: { address: primaryDomain, currency: siteCurrency },
    archivedAt,
    back: {
      href: listHref,
      label:
        section === CONTENT_SECTION.SITE_DETAILS
          ? tNavSections('contentMore')
          : contentSectionName(tContentEditor, section),
    },
  };

  if (CONTENT_SECTION_EDITORS[section].view !== CONTENT_EDITOR_VIEW.PAGE) {
    return <ContentEditorView {...viewProps} />;
  }

  const [{ moduleUses, pageAddresses, templateId }, tPageEditor] =
    await Promise.all([
      loadPageEditor(tenant, loaded.document, sectionHref),
      getTranslations('pageEditor'),
    ]);

  return (
    <PageEditorView
      {...viewProps}
      site={{ ...viewProps.site, pageAddresses }}
      moduleUses={moduleUses}
      templateSections={
        templateId && (
          <TemplateSectionsCard
            tenant={tenant}
            templateId={templateId}
            templateHref={contentDocumentHref(
              sectionHref(CONTENT_SECTION.TEMPLATES),
              templateId,
            )}
            placement={tPageEditor('templatePlacement')}
          />
        )
      }
    />
  );
};
