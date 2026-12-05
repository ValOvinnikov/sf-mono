import 'server-only';

import { listContentRows } from '@platform/server/content-editor/list-content-rows';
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
import { indexBy, unique } from 'remeda';

type TReferencingTenant = Pick<TPlatformTenant, 'id' | 'locale'>;

export const loadDocumentsReferencedBy = async (
  { id: tenantId, locale }: TReferencingTenant,
  documents: readonly TContentDocument[],
): Promise<TReferencedDocuments> => {
  const ids = new Set(documents.flatMap(referencedIds));

  if (!ids.size) {
    return {};
  }

  const rows = await listContentRows(
    tenantId,
    unique(documents.flatMap(({ _type }) => referenceTargetTypes(_type))),
  );

  return indexBy(
    rows
      .filter(({ id }) => ids.has(id))
      .map((row) => toReferenceCandidate(row, locale)),
    ({ id }) => id,
  );
};

export const loadReferencedDocuments = (
  tenant: TReferencingTenant,
  document: TContentDocument,
): Promise<TReferencedDocuments> =>
  loadDocumentsReferencedBy(tenant, [document]);
