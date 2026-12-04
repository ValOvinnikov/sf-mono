import type { listMediaAction as TListMediaAction } from '@platform/server/content/media/list-media-action';

export const listMediaAction = vi.fn<typeof TListMediaAction>(async () => ({
  isLoaded: false,
}));
