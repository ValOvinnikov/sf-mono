import { adminRoutes } from '@platform/utils/routes/routes';

export type TEditorPreviewTarget = {
  basePath: string;
  documentId?: string;
};

export const editorPreviewLinks = (
  { basePath, documentId }: TEditorPreviewTarget,
  editedDocumentId: string,
) => ({
  preview: adminRoutes.draftPreview(basePath, documentId ?? editedDocumentId),
  previewBasePath: basePath,
});
