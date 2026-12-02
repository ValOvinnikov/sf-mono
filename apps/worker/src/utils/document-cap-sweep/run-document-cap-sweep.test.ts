import { countPagesAndPostsPerTenant } from '@shinefold/db/queries/content-documents';
import { listActiveTenants } from '@shinefold/db/queries/tenants';
import { MOCK_POSTGRES_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import {
  DOCUMENT_CAP_CHECK,
  DOCUMENT_CAP_LOG,
} from '@worker/constants/document-cap';
import { MOCK_SANITY_OUTAGE } from '@worker/testing/outage/fixtures';
import {
  MOCK_OTHER_TENANT_ID,
  MOCK_TENANT_ID,
  mockProvisionedTenant,
} from '@worker/testing/tenant/fixtures';
import { logger } from '@worker/utils/logger/logger';

import { checkTenantContentCeiling } from './check-tenant-content-ceiling';
import { checkTenantDocumentCap } from './check-tenant-document-cap';
import { runDocumentCapSweep } from './run-document-cap-sweep';

vi.mock('@shinefold/db/queries/content-documents');
vi.mock('@shinefold/db/queries/tenants');
vi.mock('./check-tenant-content-ceiling');
vi.mock('./check-tenant-document-cap');

const MOCK_THIRD_TENANT_ID = 'tenant-third';
const MOCK_POSTGRES_TENANT_ID = 'tenant-postgres';
const MOCK_UNCOUNTED_POSTGRES_TENANT_ID = 'tenant-postgres-uncounted';
const MOCK_PAGES_AND_POSTS_COUNT = 1_700;

describe(runDocumentCapSweep, () => {
  beforeEach(() => {
    vi.mocked(listActiveTenants).mockResolvedValue([
      mockProvisionedTenant(),
      mockProvisionedTenant({ id: MOCK_OTHER_TENANT_ID }),
      mockProvisionedTenant({ id: MOCK_THIRD_TENANT_ID }),
    ]);
    vi.mocked(countPagesAndPostsPerTenant).mockResolvedValue([]);
  });

  it('checks every active tenant and tallies the nearing ones', async () => {
    vi.mocked(checkTenantDocumentCap)
      .mockResolvedValueOnce(DOCUMENT_CAP_CHECK.NEARING)
      .mockResolvedValueOnce(DOCUMENT_CAP_CHECK.CLEAR)
      .mockResolvedValueOnce(DOCUMENT_CAP_CHECK.SKIPPED);

    const result = await runDocumentCapSweep();

    expect(checkTenantDocumentCap).toHaveBeenCalledTimes(3);
    expect(checkTenantContentCeiling).not.toHaveBeenCalled();
    expect(result).toEqual({ checked: 2, nearing: 1, failed: 0 });
  });

  it('checks a Postgres tenant against the content ceiling with its count', async () => {
    vi.mocked(listActiveTenants).mockResolvedValue([
      mockProvisionedTenant(),
      mockProvisionedTenant({
        id: MOCK_POSTGRES_TENANT_ID,
        ...MOCK_POSTGRES_CONTENT_STORE,
      }),
      mockProvisionedTenant({
        id: MOCK_UNCOUNTED_POSTGRES_TENANT_ID,
        ...MOCK_POSTGRES_CONTENT_STORE,
      }),
    ]);
    vi.mocked(countPagesAndPostsPerTenant).mockResolvedValue([
      {
        tenantId: MOCK_POSTGRES_TENANT_ID,
        documentCount: MOCK_PAGES_AND_POSTS_COUNT,
      },
    ]);
    vi.mocked(checkTenantDocumentCap).mockResolvedValue(
      DOCUMENT_CAP_CHECK.CLEAR,
    );
    vi.mocked(checkTenantContentCeiling)
      .mockResolvedValueOnce(DOCUMENT_CAP_CHECK.NEARING)
      .mockResolvedValueOnce(DOCUMENT_CAP_CHECK.CLEAR);

    const result = await runDocumentCapSweep();

    expect(countPagesAndPostsPerTenant).toHaveBeenCalledOnce();
    expect(checkTenantDocumentCap).toHaveBeenCalledOnce();
    expect(checkTenantContentCeiling).toHaveBeenNthCalledWith(
      1,
      MOCK_POSTGRES_TENANT_ID,
      MOCK_PAGES_AND_POSTS_COUNT,
    );
    expect(checkTenantContentCeiling).toHaveBeenNthCalledWith(
      2,
      MOCK_UNCOUNTED_POSTGRES_TENANT_ID,
      0,
    );
    expect(result).toEqual({ checked: 3, nearing: 1, failed: 0 });
  });

  it('logs a tenant it cannot check and carries on with the rest', async () => {
    vi.mocked(checkTenantDocumentCap)
      .mockRejectedValueOnce(new Error(MOCK_SANITY_OUTAGE))
      .mockResolvedValue(DOCUMENT_CAP_CHECK.CLEAR);

    const result = await runDocumentCapSweep();

    expect(result).toEqual({ checked: 2, nearing: 0, failed: 1 });
    expect(logger.error).toHaveBeenCalledWith(
      DOCUMENT_CAP_LOG.SWEEP_TENANT_FAILED,
      { tenantId: MOCK_TENANT_ID, error: MOCK_SANITY_OUTAGE },
    );
  });
});
