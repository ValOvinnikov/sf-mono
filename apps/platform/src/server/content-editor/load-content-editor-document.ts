import 'server-only';

import { type TContentDocumentStatus } from '@platform/constants/content-editor';
import {
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import {
  CONTENT_LIST_VALUE,
  CONTENT_LIST_VALUES_BY_TYPE,
} from '@platform/constants/content-type-values';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { contentDocumentStatus } from '@platform/utils/content-document-status/content-document-status';
import { storedMoment } from '@platform/utils/local-date-time/local-date-time';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { notFound } from 'next/navigation';

export type TContentEditorDocument = {
  document: TContentDocument;
  revision: number;
  status: TContentDocumentStatus;
  publishedAt?: Date;
};

export const findContentDocumentOfTypes = async (
  tenantId: string,
  types: readonly string[],
  documentId: string,
): Promise<TMaybeUndefined<TContentEditorDocument>> => {
  const [entry, rows] = await Promise.all([
    queries.contentDocuments.getContentDocument(
      tenantId,
      documentId,
      CONTENT_COPY.DRAFT,
    ),
    listContentRows(tenantId, types, CONTENT_LIST_VALUES_BY_TYPE),
  ]);
  const row = rows.find(({ id }) => id === documentId);

  if (!entry || !row) return undefined;

  const publishedAt = storedMoment(
    row.values?.[CONTENT_LIST_VALUE.PUBLISHED_AT],
  );

  return {
    document: entry.document,
    revision: entry.revision,
    status: contentDocumentStatus({ ...row, publishedAt }),
    ...(publishedAt && { publishedAt }),
  };
};

const findContentEditorDocument = (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
): Promise<TMaybeUndefined<TContentEditorDocument>> =>
  findContentDocumentOfTypes(
    tenantId,
    CONTENT_SECTION_EDITORS[section].types,
    documentId,
  );

export const loadContentEditorDocument = async (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
): Promise<TContentEditorDocument> => {
  const loaded = await findContentEditorDocument(tenantId, section, documentId);

  if (!loaded) {
    notFound();
  }

  return loaded;
};
