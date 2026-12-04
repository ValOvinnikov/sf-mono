import type { isStoredAutomaticRedirect as TIsStoredAutomaticRedirect } from '@platform/server/content/stored-automatic-redirect';

export const isStoredAutomaticRedirect = vi.fn<
  typeof TIsStoredAutomaticRedirect
>(async () => false);
