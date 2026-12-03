import 'server-only';

import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import type { TExportDocuments } from './sort-export-entries';

export const importExportDocuments = async (
  tenantId: string,
  { published, drafts }: Pick<TExportDocuments, 'published' | 'drafts'>,
  userId: string,
): Promise<void> => {
  for (const document of published) {
    await queries.contentDocuments.replaceContentDocument(tenantId, document);
  }

  for (const document of drafts) {
    const current = await queries.contentDocuments.getContentDocument(
      tenantId,
      document._id,
      CONTENT_COPY.DRAFT,
    );
    const saved = await queries.contentDocuments.saveContentDocumentDraft(
      tenantId,
      document,
      current?.revision,
      userId,
    );
    if (!saved.ok) {
      throw new Error(
        `importExportDocuments: draft ${document._id} not saved.`,
      );
    }
  }
};
