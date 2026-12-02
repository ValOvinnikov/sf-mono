import type * as TModule from '@web/metadata/section-document-metadata/build-section-document-metadata';

export const buildSectionDocumentMetadata = vi.fn<
  typeof TModule.buildSectionDocumentMetadata
>(async () => ({}));
