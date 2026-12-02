import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import {
  CONTENT_EDITOR_VIEW,
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-editor';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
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
  const [{ document, revision, status }, context] = await Promise.all([
    loadContentEditorDocument(tenant.id, section, documentId),
    buildContentModelContext(tenant),
  ]);
  const EditorView = EDITOR_VIEWS[CONTENT_SECTION_EDITORS[section].view];

  return (
    <EditorView
      document={document}
      revision={revision}
      status={status}
      context={context}
      archivedAt={tenant.archivedAt}
      saveDraft={saveContentDraftAction.bind(
        null,
        tenant.id,
        section,
        documentId,
      )}
    />
  );
};
