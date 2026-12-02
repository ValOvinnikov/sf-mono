import type * as TModule from '@web/metadata/post-index-metadata/build-post-index-metadata';

export const buildPostIndexMetadata = vi.fn<
  typeof TModule.buildPostIndexMetadata
>(async () => ({}));
