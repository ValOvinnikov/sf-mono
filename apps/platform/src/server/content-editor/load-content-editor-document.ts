import 'server-only';

import {
  CONTENT_SECTION_EDITORS,
  type TContentDocumentStatus,
  type TEditableContentSection,
} from '@platform/constants/content-editor';
import { contentDocumentStatus } from '@platform/utils/content-document-status/content-document-status';
import { contentPreviewTitlePath } from '@platform/utils/content-document-title/content-document-title';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { notFound } from 'next/navigation';
import { mapToObj } from 'remeda';

type TContentEditorDocument = {
  document: TContentDocument;
  revision: number;
  status: TContentDocumentStatus;
};

export const loadContentEditorDocument = async (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
): Promise<TContentEditorDocument> => {
  const { types } = CONTENT_SECTION_EDITORS[section];
  const [entry, rows] = await Promise.all([
    queries.contentDocuments.getContentDocument(
      tenantId,
      documentId,
      CONTENT_COPY.DRAFT,
    ),
    queries.contentDocuments.listContentDocumentRows(
      tenantId,
      mapToObj(types, (type) => [type, contentPreviewTitlePath(type)]),
    ),
  ]);
  const row = rows.find(({ id }) => id === documentId);

  if (!entry || !row) {
    notFound();
  }

  return {
    document: entry.document,
    revision: entry.revision,
    status: contentDocumentStatus(row),
  };
};
