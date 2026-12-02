import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { getContentDocument } from '@shinefold/db/queries/content-documents/get-content-document';
import { listContentDocuments } from '@shinefold/db/queries/content-documents/list-content-documents';
import { toPublishedId } from '@shinefold/utils/sanity-document-id';

export async function getCurrentDocument(
  tenantId: string,
  id: string,
): Promise<TMaybeUndefined<TContentDocument>> {
  const entry = await getContentDocument(tenantId, id, CONTENT_COPY.DRAFT);

  return entry?.document;
}

export async function listDocumentsOfType(
  tenantId: string,
  type: string,
  copy: TContentCopy = CONTENT_COPY.DRAFT,
): Promise<TContentDocument[]> {
  const entries = await listContentDocuments(tenantId, copy, type);

  return entries.map(({ document }) => document);
}

export async function listOtherDocumentsOfType(
  tenantId: string,
  document: TContentDocument,
  copy: TContentCopy = CONTENT_COPY.DRAFT,
): Promise<TContentDocument[]> {
  const ownId = toPublishedId(document._id);
  const documents = await listDocumentsOfType(tenantId, document._type, copy);

  return documents.filter(({ _id }) => _id !== ownId);
}
