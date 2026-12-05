export const queries = {
  contentDocuments: {
    saveContentDocumentDraft: vi.fn(),
    getContentDocument: vi.fn(),
    getContentDocumentDraft: vi.fn(),
    getContentDocuments: vi.fn(),
    listContentDocumentRows: vi.fn(),
    listPageRows: vi.fn(),
    listContentDocumentUses: vi.fn(),
    listContentDocumentTranslations: vi.fn(),
    publishContentDocument: vi.fn(),
    publishContentDocuments: vi.fn(),
    copyModulesForPage: vi.fn(),
  },
  contentRules: {
    readLandingPlacement: vi.fn(),
  },
  contentAssets: {
    listContentAssetUses: vi.fn(),
  },
};
