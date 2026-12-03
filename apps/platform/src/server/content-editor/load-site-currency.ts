import 'server-only';

import { SITE_DETAILS_DOCUMENT_ID } from '@platform/constants/content-editor';
import { CURRENCY, type TCurrency } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { isOneOf } from '@shinefold/utils/primitives';
import { values } from 'remeda';

export const loadSiteCurrency = async (
  tenantId: string,
): Promise<TMaybeUndefined<TCurrency>> => {
  const entry = await queries.contentDocuments.getContentDocument(
    tenantId,
    SITE_DETAILS_DOCUMENT_ID,
    CONTENT_COPY.PUBLISHED,
  );
  const currency = entry?.document.currency;

  return isOneOf(values(CURRENCY), currency) ? currency : undefined;
};
