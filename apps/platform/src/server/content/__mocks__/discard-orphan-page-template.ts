import type { discardOrphanPageTemplate as TDiscardOrphanPageTemplate } from '@platform/server/content/discard-orphan-page-template';

export const discardOrphanPageTemplate = vi.fn<
  typeof TDiscardOrphanPageTemplate
>(async () => undefined);
