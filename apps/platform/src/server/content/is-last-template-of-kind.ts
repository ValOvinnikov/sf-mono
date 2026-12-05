import 'server-only';

import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { isOneOf } from '@shinefold/utils/primitives';

export const isLastTemplateOfKind = async (
  tenantId: string,
  type: TMaybeUndefined<string>,
): Promise<boolean> => {
  if (!type || !isOneOf(TEMPLATE_KIND_TYPES, type)) return false;

  const counts = await queries.contentDocuments.countContentDocumentsByType(
    tenantId,
    [type],
  );

  return (counts[type] ?? 0) <= 1;
};
