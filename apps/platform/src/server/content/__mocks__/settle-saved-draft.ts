import type { settleSavedDraft as TSettleSavedDraft } from '@platform/server/content/settle-saved-draft';

export const settleSavedDraft = vi.fn<typeof TSettleSavedDraft>(
  async ({ revision }) => ({ revision, matchesPublished: false }),
);
