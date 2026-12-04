import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MOCK_COMMIT_SHA,
  MOCK_SHORT_COMMIT_SHA,
  mockFinding,
} from '@platform/testing/findings/fixtures';
import { boxOf, isOnOneLine } from '@platform/testing/parity/element-box';
import { renderScreen } from '@platform/testing/parity/render-screen';
import {
  isScrolledSideways,
  rowWithText,
} from '@platform/testing/parity/table-row';
import { MOCK_TENANT_NAME } from '@platform/testing/tenants/fixtures';
import { FINDING_KIND, FINDING_SOURCE } from '@shinefold/config/constants';
import { mockContrastResult } from '@shinefold/db/testing/findings/fixtures';
import { page } from 'vitest/browser';

import { FindingsTable } from './findings-table';

vi.mock('@shinefold/db/queries/findings/open-finding', () => ({
  openFinding: vi.fn(),
}));

const MOCK_REGION = makeEnTranslator('findingsView')('title');
const MOCK_SOURCE = makeEnTranslator('findingSourceLabel')(
  FINDING_SOURCE.CONTRAST_CHECK,
);
const MOCK_VIEW_RUN = makeEnTranslator('contrastFindingDetails')(
  'viewRunLabel',
  { sha: MOCK_SHORT_COMMIT_SHA },
);

const renderFindings = (device: TPreviewDevice) =>
  renderScreen(
    <FindingsTable
      findings={[
        mockFinding({
          source: FINDING_SOURCE.CONTRAST_CHECK,
          kind: FINDING_KIND.CONTRAST_REGRESSION,
          contrastResult: mockContrastResult({ sha: MOCK_COMMIT_SHA }),
        }),
      ]}
    />,
    device,
  );

const boxesOfRow = () => {
  const row = rowWithText(MOCK_TENANT_NAME);
  return {
    row: boxOf(row),
    site: boxOf(row.getByRole('link', { name: MOCK_TENANT_NAME })),
    source: boxOf(row.getByRole('cell').filter({ hasText: MOCK_SOURCE })),
    lastSeen: boxOf(row.getByRole('time')),
    viewRun: boxOf(row.getByRole('link', { name: MOCK_VIEW_RUN })),
  };
};

describe(`<${FindingsTable.name}/> in a browser`, () => {
  it("leads a phone row with the finding's site and gives its details their own line", async () => {
    await renderFindings(PREVIEW_DEVICE.PHONE);

    const { row, site, source, lastSeen, viewRun } = boxesOfRow();

    expect(source.top).toBeGreaterThanOrEqual(site.bottom);
    expect(lastSeen.top).toBeGreaterThanOrEqual(site.bottom);
    expect(viewRun.top).toBeGreaterThanOrEqual(lastSeen.bottom);
    expect(viewRun.right).toBeLessThanOrEqual(row.right);
    expect(isScrolledSideways(MOCK_REGION)).toBe(false);
    await page.screenshot();
  });

  it('keeps a row on one line at the desktop width', async () => {
    await renderFindings(PREVIEW_DEVICE.DESKTOP);

    const { site, source, lastSeen, viewRun } = boxesOfRow();

    expect(
      [source, lastSeen, viewRun].every((cell) => isOnOneLine(site, cell)),
    ).toBe(true);
    await page.screenshot();
  });
});
