import 'server-only';

import { listReferenceRows } from '@platform/server/content-editor/list-reference-rows';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  type TReferencedDocuments,
  toReferenceCandidate,
} from '@platform/utils/reference-candidate/reference-candidate';
import {
  referencedIds,
  referenceTargetTypes,
} from '@platform/utils/reference-targets/reference-targets';
import type { TContentDocument } from '@shinefold/config/types';
import { indexBy } from 'remeda';

export const loadReferencedDocuments = async (
  { id: tenantId, locale }: Pick<TPlatformTenant, 'id' | 'locale'>,
  document: TContentDocument,
): Promise<TReferencedDocuments> => {
  const ids = new Set(referencedIds(document));

  if (!ids.size) {
    return {};
  }

  const rows = await listReferenceRows(
    tenantId,
    referenceTargetTypes(document._type),
  );

  return indexBy(
    rows
      .filter(({ id }) => ids.has(id))
      .map((row) => toReferenceCandidate(row, locale)),
    ({ id }) => id,
  );
};
