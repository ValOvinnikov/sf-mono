import {
  CONTENT_CEILING,
  CONTENT_CEILING_WARNING_RATIO,
  FINDING_KIND,
  FINDING_SEVERITY,
  FINDING_SOURCE,
} from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';
import {
  CONTENT_CEILING_FINDING_IDENTIFIER,
  DOCUMENT_CAP_CHECK,
} from '@worker/constants/document-cap';
import { resolveOpenFinding } from '@worker/utils/finding/find-open-finding';
import { openFindingOrThrow } from '@worker/utils/finding/open-finding-or-throw';

export async function checkTenantContentCeiling(
  tenantId: string,
  documentCount: number,
): Promise<TValueOf<typeof DOCUMENT_CAP_CHECK>> {
  if (documentCount < CONTENT_CEILING * CONTENT_CEILING_WARNING_RATIO) {
    await resolveOpenFinding(
      tenantId,
      FINDING_KIND.CONTENT_CEILING_APPROACHING,
    );
    return DOCUMENT_CAP_CHECK.CLEAR;
  }

  await openFindingOrThrow({
    tenantId,
    source: FINDING_SOURCE.DOCUMENT_COUNT_CHECK,
    kind: FINDING_KIND.CONTENT_CEILING_APPROACHING,
    identifier: CONTENT_CEILING_FINDING_IDENTIFIER,
    severity: FINDING_SEVERITY.WARNING,
    details: { documentCount, contentCeiling: CONTENT_CEILING },
  });
  return DOCUMENT_CAP_CHECK.NEARING;
}
