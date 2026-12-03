import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import { PostEditorView } from '@platform/components/features/content-editor/post-editor-view';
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
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import { loadSiteCurrency } from '@platform/server/content-editor/load-site-currency';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { getTranslations } from 'next-intl/server';

const EDITOR_VIEWS = {
  [CONTENT_EDITOR_VIEW.STANDARD]: ContentEditorView,
  [CONTENT_EDITOR_VIEW.POST]: PostEditorView,
};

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
  const EditorView = EDITOR_VIEWS[CONTENT_SECTION_EDITORS[section].view];

  return (
    <EditorView
      loaded={loaded}
      actions={{
        saveDraft: saveContentDraftAction.bind(null, id, section, documentId),
        publishContent: publishContentAction.bind(
          null,
          id,
          section,
          documentId,
        ),
      }}
      context={context}
      references={{ tenantId: id, documents: referencedDocuments }}
      site={{ address: primaryDomain, currency: siteCurrency }}
      archivedAt={archivedAt}
      links={{
        back: {
          href: listHref,
          label:
            section === CONTENT_SECTION.SITE_DETAILS
              ? tNavSections('contentMore')
              : contentSectionName(tContentEditor, section),
        },
        preview: previewHref,
      }}
    />
  );
};
