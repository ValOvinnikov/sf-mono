import 'server-only';

import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasLength } from '@shinefold/utils/primitives';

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
  page: TContentDocument,
): Promise<void> => {
  const templateId = readReferenceId(page[TEMPLATE_FIELD]);
  if (page._type !== ADDED_PAGE_TYPE || !templateId) return;

  const template = await queries.contentDocuments.getContentDocument(
    tenantId,
    templateId,
    CONTENT_COPY.DRAFT,
  );
  if (
    !template ||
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
  if (trashed.ok) {
    await queries.contentDocuments.deleteContentDocumentForever(
      tenantId,
      templateId,
    );
  }
};
