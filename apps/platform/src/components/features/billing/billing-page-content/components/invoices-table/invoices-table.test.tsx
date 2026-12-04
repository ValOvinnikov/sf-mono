import {
  MOCK_AMOUNT_PAID_TEXT,
  MOCK_INVOICE_PDF_URL,
} from '@platform/testing/billing/fixtures';
import {
  MOCK_BILLING_INVOICE,
  MOCK_INVOICE_DATE_TEXT,
} from '@platform/testing/billing/overview';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';

import { InvoicesTable } from './invoices-table';

const t = makeEnTranslator('billingPage');
const MOCK_PAID = t(`invoiceStatus.${MOCK_BILLING_INVOICE.status}`);
const MOCK_VIEW_INVOICE = t.markup('viewInvoice', {
  date: MOCK_INVOICE_DATE_TEXT,
  amount: MOCK_AMOUNT_PAID_TEXT,
  context: (chunks) => chunks,
});

const setup = customRender(InvoicesTable, { invoices: [MOCK_BILLING_INVOICE] });

describe(`<${InvoicesTable.name}/>`, () => {
  describe('an invoice with a PDF', () => {
    beforeEach(() => {
      setup();
    });

    it("lists the invoice's date, amount and status", () => {
      const [, row] = screen.getAllByRole('row');

      expect(row).toHaveTextContent(MOCK_INVOICE_DATE_TEXT);
      expect(row).toHaveTextContent(MOCK_AMOUNT_PAID_TEXT);
      expect(row).toHaveTextContent(MOCK_PAID);
    });

    it('links the invoice, naming its date and amount', () => {
      const link = screen.getByRole('link');

      expect(link).toHaveAccessibleName(
        expect.stringContaining(MOCK_VIEW_INVOICE),
      );
      expect(link).toHaveAttribute('href', MOCK_INVOICE_PDF_URL);
    });
  });

  it('offers no link for an invoice without one', () => {
    setup({ invoices: [{ ...MOCK_BILLING_INVOICE, url: undefined }] });

    const link = screen.queryByRole('link');

    expect(link).not.toBeInTheDocument();
  });

  it('says there are no invoices yet', () => {
    setup({ invoices: [] });

    const empty = screen.getByText('No invoices yet.');

    expect(empty).toBeVisible();
  });
});
