import type { withKindTemplate as TWithKindTemplate } from '@platform/server/content/kind-template';

export const withKindTemplate = vi.fn<typeof TWithKindTemplate>(
  async (_tenantId, document) => document,
);
