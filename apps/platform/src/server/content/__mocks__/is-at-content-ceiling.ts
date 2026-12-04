import type { isAtContentCeiling as TIsAtContentCeiling } from '@platform/server/content/is-at-content-ceiling';

export const isAtContentCeiling = vi.fn<typeof TIsAtContentCeiling>(
  async () => false,
);
