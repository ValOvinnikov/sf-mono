import type { resolveRichTextLinksAction as TResolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';

export const resolveRichTextLinksAction = vi.fn<
  typeof TResolveRichTextLinksAction
>(async () => ({ isLoaded: true, links: [] }));
