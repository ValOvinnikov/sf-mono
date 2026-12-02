import { toGeneratedPostTakeaways } from '@shinefold/config';
import { queries } from '@shinefold/db';
import {
  isTenantStoreContext,
  service,
  type TSaveSkimDraftInput,
  type TTenantContentContext,
} from '@shinefold/service';
import { safeAsync, type TResult } from '@shinefold/utils';

const saveStoreSummaryDraft = safeAsync(
  async (
    { postId, summary, model }: TSaveSkimDraftInput,
    tenantId: string,
  ): Promise<void> => {
    const isWritten = await queries.contentDocuments.setPostSummaryDraft(
      tenantId,
      postId,
      toGeneratedPostTakeaways(summary, model),
    );
    if (!isWritten) {
      throw new Error(`setPostSummaryDraft: no live post "${postId}"`);
    }
  },
);

export const saveSummaryDraft = (
  input: TSaveSkimDraftInput,
  tenant: TTenantContentContext,
): Promise<TResult<void>> =>
  isTenantStoreContext(tenant)
    ? saveStoreSummaryDraft(input, tenant.tenantId)
    : service.editorial.skim.v1.saveSkimDraft(input, tenant);
