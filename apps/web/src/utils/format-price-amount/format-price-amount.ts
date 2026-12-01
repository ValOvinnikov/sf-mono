export interface IFormatPriceAmountArgs {
  amount: number;
  locale: string;
  currency: string;
}

export const formatPriceAmount = ({
  amount,
  locale,
  currency,
}: IFormatPriceAmountArgs): string =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    trailingZeroDisplay: 'stripIfInteger',
  }).format(amount);
