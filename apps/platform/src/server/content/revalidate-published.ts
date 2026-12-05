import 'server-only';

import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';

import { revalidateContent } from './revalidate-content';

type TPublishedChange = {
  before: TMaybeUndefined<TContentDocument>;
  after: TMaybeUndefined<TContentDocument>;
};

const operationOf = ({ before, after }: TPublishedChange) => {
  if (!before) return SANITY_WEBHOOK_OPERATION.CREATE;
  return after
    ? SANITY_WEBHOOK_OPERATION.UPDATE
    : SANITY_WEBHOOK_OPERATION.DELETE;
};

export const revalidatePublished = (
  tenantId: string,
  change: TPublishedChange,
): Promise<void> =>
  revalidateContent({
    tenantId,
    operation: operationOf(change),
    before: change.before ?? null,
    after: change.after ?? null,
  });
