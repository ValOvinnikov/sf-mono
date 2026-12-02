import type { TContentDocument } from '@shinefold/config/types';
import type { createContentDocumentIfMissing } from '@shinefold/db/queries/content-documents';

export async function createStoreDocumentsIfMissing(
  tenantId: string,
  documents: readonly TContentDocument[],
  createDocumentIfMissing: typeof createContentDocumentIfMissing,
): Promise<boolean> {
  let isAnyCreated = false;
  for (const document of documents) {
    const isCreated = await createDocumentIfMissing(tenantId, document);
    isAnyCreated ||= isCreated;
  }
  return isAnyCreated;
}
