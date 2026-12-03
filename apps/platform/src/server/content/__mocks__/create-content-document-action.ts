import type { createContentDocumentAction as TCreateContentDocumentAction } from '@platform/server/content/create-content-document-action';

export const createContentDocumentAction =
  vi.fn<typeof TCreateContentDocumentAction>();
