import 'server-only';

import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { loadPageTranslations } from '@platform/server/content/load-page-translations';
import { offeredContentLanguages } from '@platform/server/content/resolve-content-language-state';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

import { loadContentEditorDocument } from './load-content-editor-document';
import { loadLinkPageLanguages } from './load-link-page-languages';
import { loadReferencedDocuments } from './load-referenced-documents';

export const loadEditorDocument = async (
  tenant: TPlatformTenant,
  section: TEditableContentSection,
  documentId: string,
) => {
  const loaded = await loadContentEditorDocument(
    tenant.id,
    section,
    documentId,
  );
  const [referencedDocuments, translations] = await Promise.all([
    loadReferencedDocuments(tenant, loaded.document),
    loadPageTranslations(tenant, loaded.document),
  ]);

  return {
    loaded,
    referencedDocuments,
    translations,
    linkPageLanguages: await loadLinkPageLanguages(
      tenant,
      loaded.document,
      referencedDocuments,
      offeredContentLanguages(tenant).offered,
    ),
  };
};
