import 'server-only';

import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';

import { revalidateContent } from './revalidate-content';

type TPublishedChange = {
  before: TMaybeUndefined<TContentDocument>;
  after: TContentDocument;
};

export const revalidatePublished = (
  tenantId: string,
  { before, after }: TPublishedChange,
): Promise<void> =>
  revalidateContent({
    tenantId,
    operation: before
      ? SANITY_WEBHOOK_OPERATION.UPDATE
      : SANITY_WEBHOOK_OPERATION.CREATE,
    before: before ?? null,
    after,
  });
