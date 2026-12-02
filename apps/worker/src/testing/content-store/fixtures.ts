import type { TContentDocument } from '@shinefold/config/types';
import type { TContentDocumentEntry } from '@shinefold/db/queries/content-documents';
import { MOCK_NOW } from '@worker/testing/clock/frozen-clock';

export function mockContentDocumentEntry(
  document: TContentDocument,
): TContentDocumentEntry {
  return { document, revision: 1, createdAt: MOCK_NOW, updatedAt: MOCK_NOW };
}
