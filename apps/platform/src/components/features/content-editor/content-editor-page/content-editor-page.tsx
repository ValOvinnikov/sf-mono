import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import {
  CONTENT_EDITOR_VIEW,
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { moveContentDocumentToTrashAction } from '@platform/server/content/move-content-document-to-trash-action';
import { publishContentAction } from '@platform/server/content/publish-content-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import { loadSiteCurrency } from '@platform/server/content-editor/load-site-currency';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { isUndefined } from '@shinefold/utils/primitives';

const EDITOR_VIEWS = {
  [CONTENT_EDITOR_VIEW.STANDARD]: ContentEditorView,
};

export type TContentEditorPageProps = {
  tenant: TPlatformTenant;
  section: TEditableContentSection;
  documentId: string;
  listPath?: string;
};

export const ContentEditorPage = async ({
  tenant,
  section,
  documentId,
  listPath,
}: TContentEditorPageProps) => {
  const { id, primaryDomain, archivedAt } = tenant;
  const [{ loaded, referencedDocuments }, context, siteCurrency] =
    await Promise.all([
      loadContentEditorDocument(id, section, documentId).then(
        async (entry) => ({
          loaded: entry,
          referencedDocuments: await loadReferencedDocuments(
            tenant,
            entry.document,
          ),
        }),
      ),
      buildContentModelContext(tenant),
      loadSiteCurrency(id),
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
      trash={
        isUndefined(listPath)
          ? undefined
          : {
              moveToTrash: moveContentDocumentToTrashAction.bind(
                null,
                id,
                section,
                documentId,
              ),
              listPath,
            }
      }
    />
  );
};
