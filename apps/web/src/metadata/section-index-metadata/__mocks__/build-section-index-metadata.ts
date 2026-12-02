import type * as TModule from '@web/metadata/section-index-metadata/build-section-index-metadata';

export const buildSectionIndexMetadata = vi.fn<
  typeof TModule.buildSectionIndexMetadata
>(async () => ({}));
