import type { moveContentDocumentToTrashAction as TMoveContentDocumentToTrashAction } from '@platform/server/content/move-content-document-to-trash-action';

export const moveContentDocumentToTrashAction =
  vi.fn<typeof TMoveContentDocumentToTrashAction>();
