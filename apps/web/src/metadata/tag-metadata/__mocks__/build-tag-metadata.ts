import type * as TModule from '@web/metadata/tag-metadata/build-tag-metadata';

export const buildTagMetadata = vi.fn<typeof TModule.buildTagMetadata>(
  async () => ({}),
);
