import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import {
  CONTENT_EDITOR_VIEW,
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-editor';
import { publishContentAction } from '@platform/server/content/publish-content-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

const EDITOR_VIEWS = {
  [CONTENT_EDITOR_VIEW.STANDARD]: ContentEditorView,
};

export type TContentEditorPageProps = {
  tenant: TPlatformTenant;
  section: TEditableContentSection;
  documentId: string;
};

export const ContentEditorPage = async ({
  tenant,
  section,
  documentId,
}: TContentEditorPageProps) => {
  const { id, primaryDomain, archivedAt } = tenant;
  const [{ document, revision, status, referencedDocuments }, context] =
    await Promise.all([
      loadContentEditorDocument(id, section, documentId).then(
        async (entry) => ({
          ...entry,
          referencedDocuments: await loadReferencedDocuments(
            tenant,
            entry.document,
          ),
        }),
      ),
      buildContentModelContext(tenant),
    ]);
  const EditorView = EDITOR_VIEWS[CONTENT_SECTION_EDITORS[section].view];

  return (
    <EditorView
      document={document}
      revision={revision}
      status={status}
      context={context}
      references={{ tenantId: id, documents: referencedDocuments }}
      siteAddress={primaryDomain}
      archivedAt={archivedAt}
      saveDraft={saveContentDraftAction.bind(null, id, section, documentId)}
      publishContent={publishContentAction.bind(null, id, section, documentId)}
    />
  );
};
