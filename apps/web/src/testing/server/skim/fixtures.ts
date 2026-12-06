import { MOCK_POSTGRES_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import type { TSkimTenantRequest } from '@web/server/skim/go-live-request/go-live-request';
import type { TStoreSkimRequest } from '@web/server/skim/read-store-skim-request/read-store-skim-request';
import { MOCK_SUGGESTION_API_KEY } from '@web/testing/server/ai-suggestion/fixtures';
import {
  MOCK_TENANT_STORE_CONTEXT,
  mockTenant,
} from '@web/testing/shared/tenant/fixtures';

export const mockStoreSkimRequest = <TBody extends TSkimTenantRequest>(
  body: TBody,
): TStoreSkimRequest<TBody> => ({
  body,
  tenant: mockTenant(MOCK_POSTGRES_CONTENT_STORE),
  readTenant: MOCK_TENANT_STORE_CONTEXT,
  apiKey: MOCK_SUGGESTION_API_KEY,
});
