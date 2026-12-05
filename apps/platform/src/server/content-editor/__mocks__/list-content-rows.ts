import type {
  documentTitlePathsByType as TDocumentTitlePathsByType,
  listContentRows as TListContentRows,
} from '@platform/server/content-editor/list-content-rows';

export const listContentRows = vi.fn<typeof TListContentRows>();

export const documentTitlePathsByType = vi.fn<typeof TDocumentTitlePathsByType>(
  () => ({}),
);
