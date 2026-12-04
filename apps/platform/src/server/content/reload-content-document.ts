import 'server-only';

import {
  findContentDocumentOfTypes,
  type TContentEditorDocument,
} from '@platform/server/content-editor/load-content-editor-document';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';

import {
  loadForContentEditor,
  type TContentEditorLoadResult,
} from './load-for-content-editor';

export type TReloadedContentDocument = {
  loaded: TContentEditorDocument;
  referencedDocuments: TReferencedDocuments;
};

export type TReloadContentDocumentResult =
  TContentEditorLoadResult<TReloadedContentDocument>;

export const reloadContentDocument = (
  tenantId: string,
  types: readonly string[],
  documentId: string,
): Promise<TReloadContentDocumentResult> =>
  loadForContentEditor(tenantId, documentId, async (tenant) => {
    const loaded = await findContentDocumentOfTypes(
      tenant.id,
      types,
      documentId,
    );

    return (
      loaded && {
        loaded,
        referencedDocuments: await loadReferencedDocuments(
          tenant,
          loaded.document,
        ),
      }
    );
  });
