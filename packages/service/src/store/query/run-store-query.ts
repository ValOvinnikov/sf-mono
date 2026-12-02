import type { TMaybeUndefined } from '@shinefold/config';
import { isDraftRead } from '@shinefold/service/shared/perspective/is-draft-read/is-draft-read';
import type { TDataCacheOptions } from '@shinefold/service/shared/types/cache/data-cache-options';
import type { TTenantStoreContext } from '@shinefold/service/store/context/context';
import { toStoreDataset } from '@shinefold/service/store/documents/to-store-dataset';
import { evaluate, parse } from 'groq-js';

export async function runStoreQuery(
  query: string,
  params: Record<string, unknown>,
  tenant: TTenantStoreContext,
  cacheOptions: TMaybeUndefined<TDataCacheOptions>,
): Promise<unknown> {
  const { tenantId, documentSource } = tenant;
  const isDraft = isDraftRead(tenant);

  async function run(): Promise<unknown> {
    const rows = await documentSource.load(isDraft);
    const value = await evaluate(parse(query), {
      dataset: toStoreDataset(rows, isDraft),
      params,
    });
    return value.get();
  }

  if (isDraft || !cacheOptions || cacheOptions.revalidate === 0) return run();

  return documentSource.cacheQuery(
    run,
    [tenantId, query, JSON.stringify(params)],
    cacheOptions,
  );
}
