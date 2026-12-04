import {
  MOCK_AMOUNT_PAID_TEXT,
  MOCK_INVOICE_PDF_URL,
} from '@platform/testing/billing/fixtures';
import { MOCK_BILLING_INVOICE } from '@platform/testing/billing/overview';
import { customRender, screen } from '@platform/testing/custom-render';

import { InvoicesTable } from './invoices-table';

const setup = customRender(InvoicesTable, { invoices: [MOCK_BILLING_INVOICE] });

describe(`<${InvoicesTable.name}/>`, () => {
  describe('an invoice with a PDF', () => {
    beforeEach(() => {
      setup();
    });

    it("lists the invoice's date, amount and status", () => {
      const [, row] = screen.getAllByRole('row');

      expect(row).toHaveTextContent('Oct 2, 2026');
      expect(row).toHaveTextContent(MOCK_AMOUNT_PAID_TEXT);
      expect(row).toHaveTextContent('Paid');
    });

    it('links the invoice, naming its date and amount', () => {
      const link = screen.getByRole('link', {
        name: /^View invoice from Oct 2, 2026, \$29\.00/,
      });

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
