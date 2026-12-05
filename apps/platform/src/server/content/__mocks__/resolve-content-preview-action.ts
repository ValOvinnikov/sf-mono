import type { resolveContentPreviewAction as TResolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';

export const resolveContentPreviewAction =
  vi.fn<typeof TResolveContentPreviewAction>();
