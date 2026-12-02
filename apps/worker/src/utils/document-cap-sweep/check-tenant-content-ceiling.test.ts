import {
  CONTENT_CEILING,
  CONTENT_CEILING_WARNING_RATIO,
  ERROR_CODE,
  FINDING_KIND,
  FINDING_SEVERITY,
  FINDING_SOURCE,
} from '@shinefold/config/constants';
import {
  listFindingsForTenant,
  openFinding,
  resolveFinding,
} from '@shinefold/db/queries/findings';
import { errorResult, okResult } from '@shinefold/utils';
import {
  CONTENT_CEILING_FINDING_IDENTIFIER,
  DOCUMENT_CAP_CHECK,
} from '@worker/constants/document-cap';
import { mockOpenFindingSummary } from '@worker/testing/finding/fixtures';
import { MOCK_TENANT_ID } from '@worker/testing/tenant/fixtures';

import { checkTenantContentCeiling } from './check-tenant-content-ceiling';

vi.mock('@shinefold/db/queries/findings');

const MOCK_COUNT_AT_THRESHOLD = Math.ceil(
  CONTENT_CEILING * CONTENT_CEILING_WARNING_RATIO,
);
const MOCK_COUNT_UNDER_THRESHOLD = MOCK_COUNT_AT_THRESHOLD - 1;

describe(checkTenantContentCeiling, () => {
  beforeEach(() => {
    vi.mocked(listFindingsForTenant).mockResolvedValue([]);
    vi.mocked(openFinding).mockResolvedValue(okResult({} as never));
    vi.mocked(resolveFinding).mockResolvedValue(okResult({} as never));
  });

  it('opens a warning naming count and ceiling at the threshold', async () => {
    const outcome = await checkTenantContentCeiling(
      MOCK_TENANT_ID,
      MOCK_COUNT_AT_THRESHOLD,
    );

    expect(outcome).toBe(DOCUMENT_CAP_CHECK.NEARING);
    expect(openFinding).toHaveBeenCalledWith({
      tenantId: MOCK_TENANT_ID,
      source: FINDING_SOURCE.DOCUMENT_COUNT_CHECK,
      kind: FINDING_KIND.CONTENT_CEILING_APPROACHING,
      identifier: CONTENT_CEILING_FINDING_IDENTIFIER,
      severity: FINDING_SEVERITY.WARNING,
      details: {
        documentCount: MOCK_COUNT_AT_THRESHOLD,
        contentCeiling: CONTENT_CEILING,
      },
    });
  });

  it('resolves the open warning once the count drops back under the threshold', async () => {
    vi.mocked(listFindingsForTenant).mockResolvedValue([
      mockOpenFindingSummary(FINDING_KIND.CONTENT_CEILING_APPROACHING),
    ]);

    const outcome = await checkTenantContentCeiling(
      MOCK_TENANT_ID,
      MOCK_COUNT_UNDER_THRESHOLD,
    );

    expect(outcome).toBe(DOCUMENT_CAP_CHECK.CLEAR);
    expect(openFinding).not.toHaveBeenCalled();
    expect(resolveFinding).toHaveBeenCalledOnce();
  });

  it('leaves another kind of open finding alone under the threshold', async () => {
    vi.mocked(listFindingsForTenant).mockResolvedValue([
      mockOpenFindingSummary(FINDING_KIND.DOCUMENT_CAP_APPROACHING),
    ]);

    await checkTenantContentCeiling(MOCK_TENANT_ID, MOCK_COUNT_UNDER_THRESHOLD);

    expect(resolveFinding).not.toHaveBeenCalled();
  });

  it('throws when the warning cannot be opened', async () => {
    vi.mocked(openFinding).mockResolvedValue(
      errorResult(ERROR_CODE.DB_NOT_FOUND),
    );

    await expect(
      checkTenantContentCeiling(MOCK_TENANT_ID, MOCK_COUNT_AT_THRESHOLD),
    ).rejects.toThrow(/could not be opened/);
  });
});
