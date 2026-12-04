import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { MOCK_AMOUNT_PAID_TEXT } from '@platform/testing/billing/fixtures';
import {
  MOCK_BILLING_INVOICE,
  MOCK_INVOICE_DATE_TEXT,
} from '@platform/testing/billing/overview';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { boxOf, isOnOneLine } from '@platform/testing/parity/element-box';
import { renderScreen } from '@platform/testing/parity/render-screen';
import {
  isScrolledSideways,
  rowWithText,
} from '@platform/testing/parity/table-row';
import { page } from 'vitest/browser';

import { InvoicesTable } from './invoices-table';

const t = makeEnTranslator('billingPage');
const MOCK_INVOICES_TITLE = t('invoicesTitle');
const MOCK_PAID = t(`invoiceStatus.${MOCK_BILLING_INVOICE.status}`);

const renderInvoices = (device: TPreviewDevice) =>
  renderScreen(<InvoicesTable invoices={[MOCK_BILLING_INVOICE]} />, device);

const boxesOfRow = () => {
  const row = rowWithText(MOCK_AMOUNT_PAID_TEXT);
  return {
    date: boxOf(row.getByRole('time')),
    amount: boxOf(
      row.getByRole('cell').filter({
        hasText: MOCK_AMOUNT_PAID_TEXT,
        hasNot: page.getByRole('link'),
      }),
    ),
    status: boxOf(row.getByText(MOCK_PAID, { exact: true })),
    view: boxOf(
      row.getByRole('link', { name: new RegExp(MOCK_INVOICE_DATE_TEXT) }),
    ),
  };
};

describe(`<${InvoicesTable.name}/> in a browser`, () => {
  it('puts View beside the date and the amount and status below on a phone', async () => {
    await renderInvoices(PREVIEW_DEVICE.PHONE);

    const { date, amount, status, view } = boxesOfRow();

    expect(isOnOneLine(date, view)).toBe(true);
    expect(view.left).toBeGreaterThan(date.right);
    expect(amount.top).toBeGreaterThanOrEqual(view.bottom);
    expect(isOnOneLine(amount, status)).toBe(true);
    expect(amount.left).toBeLessThan(status.left);
    expect(isScrolledSideways(MOCK_INVOICES_TITLE)).toBe(false);
    await page.screenshot();
  });

  it('keeps a row on one line at the desktop width', async () => {
    await renderInvoices(PREVIEW_DEVICE.DESKTOP);

    const { date, ...cells } = boxesOfRow();

    expect(Object.values(cells).every((cell) => isOnOneLine(date, cell))).toBe(
      true,
    );
    await page.screenshot();
  });
});
