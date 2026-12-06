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
    countTemplatePages: vi.fn(),
    moveContentDocumentToTrash: vi.fn(),
    deleteContentDocumentForever: vi.fn(),
    replaceContentDocumentAtRevision: vi.fn(),
    contentDraftMatchesPublished: vi.fn(),
  },
  tenants: {
    getTenantLocales: vi.fn(),
  },
  contentRules: {
    readLandingPlacement: vi.fn(),
  },
  contentAssets: {
    listContentAssetUses: vi.fn(),
  },
};
