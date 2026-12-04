import { STRIPE_INVOICE_STATUS } from '@platform/constants/billing';
import type {
  TBillingInvoice,
  TBillingNextPayment,
} from '@platform/server/billing/fetch-stripe-billing';
import type { TBillingAmountOwed } from '@platform/server/billing/read-amount-owed';
import {
  MOCK_AMOUNT_PAID,
  MOCK_INVOICE_PDF_URL,
  MOCK_STRIPE_CURRENCY,
  MOCK_STRIPE_INVOICE_ID,
  MOCK_STRIPE_CUSTOMER_ID,
  MOCK_STRIPE_SUBSCRIPTION_ID,
} from '@platform/testing/billing/fixtures';
import type { TStripeAmount } from '@shinefold/config';
import type { TTenantBilling } from '@shinefold/db/queries/tenants/tenant-billing';
import { MOCK_EMPTY_TENANT_BILLING } from '@shinefold/db/testing/tenants/billing';

export const MOCK_DRAFT_INVOICE_STATUS = 'draft';

export const MOCK_STRIPE_AMOUNT: TStripeAmount = {
  minorUnits: MOCK_AMOUNT_PAID,
  currency: MOCK_STRIPE_CURRENCY,
};

export const MOCK_INVOICE_DATE_TEXT = 'Oct 2, 2026';

export const MOCK_BILLING_INVOICE: TBillingInvoice = {
  id: MOCK_STRIPE_INVOICE_ID,
  issuedAt: new Date('2026-10-02T00:00:00.000Z'),
  amount: MOCK_STRIPE_AMOUNT,
  status: STRIPE_INVOICE_STATUS.PAID,
  url: MOCK_INVOICE_PDF_URL,
};

export const MOCK_NEXT_PAYMENT: TBillingNextPayment = {
  dueAt: new Date('2026-12-02T00:00:00.000Z'),
  amount: MOCK_STRIPE_AMOUNT,
};

export const MOCK_RETRY_AT = new Date('2026-11-28T00:00:00.000Z');

export const MOCK_AMOUNT_OWED: TBillingAmountOwed = {
  amount: MOCK_STRIPE_AMOUNT,
  retryAt: MOCK_RETRY_AT,
};

export const MOCK_PAYING_TENANT_BILLING: TTenantBilling = {
  ...MOCK_EMPTY_TENANT_BILLING,
  stripeCustomerId: MOCK_STRIPE_CUSTOMER_ID,
  stripeSubscriptionId: MOCK_STRIPE_SUBSCRIPTION_ID,
};
