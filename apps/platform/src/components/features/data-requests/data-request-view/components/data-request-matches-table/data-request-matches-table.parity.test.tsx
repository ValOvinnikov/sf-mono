import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import {
  MOCK_DATA_REQUEST_EMAIL,
  MOCK_DATA_REQUEST_SITE_NAME,
  mockDataRequestMatch,
} from '@platform/testing/data-requests/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { boxOf, isOnOneLine } from '@platform/testing/parity/element-box';
import { renderScreen } from '@platform/testing/parity/render-screen';
import {
  cellWith,
  isScrolledSideways,
  rowWithText,
} from '@platform/testing/parity/table-row';
import { page } from 'vitest/browser';

import { DataRequestMatchesTable } from './data-request-matches-table';

const MOCK_REGION = makeEnTranslator('dataRequestMatchesTable')('regionLabel');

const renderMatches = (device: TPreviewDevice) =>
  renderScreen(
    <DataRequestMatchesTable matches={[mockDataRequestMatch()]} />,
    device,
  );

const boxesOfRow = () => {
  return {
    email: cellWith(MOCK_DATA_REQUEST_EMAIL, MOCK_DATA_REQUEST_EMAIL),
    site: cellWith(MOCK_DATA_REQUEST_EMAIL, MOCK_DATA_REQUEST_SITE_NAME),
    recorded: boxOf(rowWithText(MOCK_DATA_REQUEST_EMAIL).getByRole('time')),
  };
};

describe(`<${DataRequestMatchesTable.name}/> in a browser`, () => {
  it('leads a phone row with the matched email, the rest below', async () => {
    await renderMatches(PREVIEW_DEVICE.PHONE);

    const { email, site, recorded } = boxesOfRow();

    expect(site.top).toBeGreaterThanOrEqual(email.bottom);
    expect(recorded.top).toBeGreaterThanOrEqual(email.bottom);
    expect(isScrolledSideways(MOCK_REGION)).toBe(false);
    await page.screenshot();
  });

  it('keeps a row on one line at the desktop width', async () => {
    await renderMatches(PREVIEW_DEVICE.DESKTOP);

    const { email, site, recorded } = boxesOfRow();

    expect(isOnOneLine(email, site)).toBe(true);
    expect(isOnOneLine(email, recorded)).toBe(true);
    await page.screenshot();
  });
});
