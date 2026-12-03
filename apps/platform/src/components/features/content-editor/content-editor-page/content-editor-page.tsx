import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import {
  CONTENT_EDITOR_VIEW,
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-editor';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { loadSiteCurrency } from '@platform/server/content-editor/load-site-currency';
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
  const [{ document, revision, status }, context, siteCurrency] =
    await Promise.all([
      loadContentEditorDocument(id, section, documentId),
      buildContentModelContext(tenant),
      loadSiteCurrency(id),
    ]);
  const EditorView = EDITOR_VIEWS[CONTENT_SECTION_EDITORS[section].view];

  return (
    <EditorView
      document={document}
      revision={revision}
      status={status}
      context={context}
      siteAddress={primaryDomain}
      siteCurrency={siteCurrency}
      archivedAt={archivedAt}
      saveDraft={saveContentDraftAction.bind(null, id, section, documentId)}
    />
  );
};
