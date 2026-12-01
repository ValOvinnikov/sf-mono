import type { TDataCacheOptions } from '@shinefold/service/shared/types/cache/data-cache-options';
import type { TTenantStoreContext } from '@shinefold/service/store/context/context';
import { toStoreDataset } from '@shinefold/service/store/documents/to-store-dataset';
import { evaluate, parse } from 'groq-js';

export async function runStoreQuery(
  query: string,
  params: Record<string, unknown>,
  { tenantId, documentSource }: TTenantStoreContext,
  cacheOptions?: TDataCacheOptions,
): Promise<unknown> {
  async function run(): Promise<unknown> {
    const dataset = toStoreDataset(await documentSource.load());
    const value = await evaluate(parse(query), { dataset, params });
    return value.get();
  }

  if (!cacheOptions || cacheOptions.revalidate === 0) return run();

  return documentSource.cacheQuery(
    run,
    [tenantId, query, JSON.stringify(params)],
    cacheOptions,
  );
}
