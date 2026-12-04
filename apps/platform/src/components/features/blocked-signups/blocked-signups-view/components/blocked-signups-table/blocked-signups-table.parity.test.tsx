import { faker } from '@faker-js/faker';
import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import {
  MOCK_BLOCK_AUTHOR_EMAIL,
  MOCK_BLOCKING_SUSPENSION,
  mockBlockedSignupEntry,
} from '@platform/testing/blocked-signups/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { MIN_PHONE_CONTROL_HEIGHT_PX } from '@platform/testing/parity/control-heights';
import { boxOf, isOnOneLine } from '@platform/testing/parity/element-box';
import { renderScreen } from '@platform/testing/parity/render-screen';
import {
  isScrolledSideways,
  rowWithText,
} from '@platform/testing/parity/table-row';
import { page } from 'vitest/browser';

import { BlockedSignupsTable } from './blocked-signups-table';

faker.seed(8735);

const MOCK_LONG_VALUE = `${faker.string.alpha(48)}.example`;
const MOCK_LONG_REASON = faker.lorem.sentences(4);
const MOCK_REGION = makeEnTranslator('blockedSignupsTable')('regionLabel');
const MOCK_REMOVE = makeEnTranslator('removeBlockedIdentityControl')(
  'triggerAriaLabel',
  { value: MOCK_LONG_VALUE },
);

const renderBlocked = (device: TPreviewDevice) =>
  renderScreen(
    <BlockedSignupsTable
      entries={[
        mockBlockedSignupEntry({
          displayValue: MOCK_LONG_VALUE,
          reason: MOCK_LONG_REASON,
          suspension: MOCK_BLOCKING_SUSPENSION,
        }),
      ]}
    />,
    device,
  );

const boxesOfRow = () => {
  const row = rowWithText(MOCK_LONG_VALUE);
  return {
    row: boxOf(row),
    value: boxOf(row.getByText(MOCK_LONG_VALUE, { exact: true })),
    reason: boxOf(row.getByText(MOCK_LONG_REASON, { exact: true })),
    addedBy: boxOf(
      row.getByRole('cell').filter({ hasText: MOCK_BLOCK_AUTHOR_EMAIL }),
    ),
    remove: boxOf(page.getByRole('button', { name: MOCK_REMOVE })),
  };
};

describe(`<${BlockedSignupsTable.name}/> in a browser`, () => {
  it('leads a phone row with the value and Remove, wrapping the long value and reason', async () => {
    await renderBlocked(PREVIEW_DEVICE.PHONE);

    const { row, value, reason, addedBy, remove } = boxesOfRow();

    expect(isOnOneLine(value, remove)).toBe(true);
    expect(remove.left).toBeGreaterThan(value.left);
    expect(remove.height).toBeGreaterThanOrEqual(MIN_PHONE_CONTROL_HEIGHT_PX);
    expect(reason.top).toBeGreaterThanOrEqual(remove.bottom);
    expect(addedBy.top).toBeGreaterThanOrEqual(reason.bottom);
    expect(value.right).toBeLessThanOrEqual(row.right);
    expect(reason.right).toBeLessThanOrEqual(row.right);
    expect(isScrolledSideways(MOCK_REGION)).toBe(false);
    await page.screenshot();
  });

  it('keeps a row on one line at the desktop width', async () => {
    await renderBlocked(PREVIEW_DEVICE.DESKTOP);

    const { value, reason, addedBy, remove } = boxesOfRow();

    expect(
      [reason, addedBy, remove].every((cell) => isOnOneLine(value, cell)),
    ).toBe(true);
    await page.screenshot();
  });
});
