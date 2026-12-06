import 'server-only';

import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasLength } from '@shinefold/utils/primitives';

import {
  recordContentDeletedForever,
  recordContentTrashed,
} from './record-content-removed';

const isUnused = async (tenantId: string, templateId: string) => {
  const counts = await Promise.all(
    [CONTENT_COPY.DRAFT, CONTENT_COPY.PUBLISHED].map((copy) =>
      queries.contentDocuments.countTemplatePages(tenantId, [templateId], copy),
    ),
  );

  return counts.every((count) => !count[templateId]);
};

export const discardOrphanPageTemplate = async (
  tenantId: string,
  userId: string,
  templateId: string,
): Promise<void> => {
  const template = await queries.contentDocuments.getContentDocument(
    tenantId,
    templateId,
    CONTENT_COPY.DRAFT,
  );
  if (
    template?.document._type !== PAGE_TEMPLATE_TYPE ||
    hasLength(sectionMembers(template.document)) ||
    !(await isUnused(tenantId, templateId))
  ) {
    return;
  }

  const trashed = await queries.contentDocuments.moveContentDocumentToTrash(
    tenantId,
    templateId,
    userId,
  );
  if (!trashed.ok) {
    throw new Error(`The page template ${templateId} could not be trashed`);
  }
  await recordContentTrashed(tenantId, templateId, trashed.data);

  const deleted = await queries.contentDocuments.deleteContentDocumentForever(
    tenantId,
    templateId,
  );
  if (deleted) {
    await recordContentDeletedForever(tenantId, templateId, deleted.type);
  }
};
