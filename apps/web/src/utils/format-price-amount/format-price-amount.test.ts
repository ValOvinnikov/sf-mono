import { BILLING_CURRENCY } from '@shinefold/db/constants';

import { formatPriceAmount } from './format-price-amount';

const GBP = { currency: BILLING_CURRENCY.GBP, locale: 'en-GB' };
const JPY = { currency: 'JPY', locale: 'ja-JP' };

const format = (
  amount: number,
  { currency, locale }: { currency: string; locale: string } = GBP,
) => formatPriceAmount({ amount, locale, currency });

describe(formatPriceAmount, () => {
  it.each([
    {
      case: 'strips the decimals from a whole amount',
      amount: 49,
      expected: '£49',
    },
    {
      case: 'keeps two decimals for a fractional amount',
      amount: 49.99,
      expected: '£49.99',
    },
  ])('$case', ({ amount, expected }) => {
    expect(format(amount)).toBe(expected);
  });

  it('formats zero as an amount', () => {
    expect(format(0)).toBe('£0');
  });

  it("uses the currency's own minor units", () => {
    expect(format(5000, JPY)).toBe('￥5,000');
  });
});
