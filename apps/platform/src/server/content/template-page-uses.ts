import 'server-only';

import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

export const mostTemplatePageUses = async (
  tenantId: string,
  templateId: string,
): Promise<number> => {
  const counts = await Promise.all(
    [CONTENT_COPY.DRAFT, CONTENT_COPY.PUBLISHED].map((copy) =>
      queries.contentDocuments.countTemplatePages(tenantId, [templateId], copy),
    ),
  );

  return Math.max(...counts.map((count) => count[templateId] ?? 0));
};
