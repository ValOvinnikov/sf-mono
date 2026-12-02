import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { BRAND_VARIANT, CTA_VARIANT } from '@shinefold/config/constants';

import { isCtaBandToneContrasting } from './cta-band-tone';

const { PRIMARY, SECONDARY } = BRAND_VARIANT;

describe(isCtaBandToneContrasting, () => {
  it.each([
    {
      variant: CTA_VARIANT.CALLOUT,
      card: PRIMARY,
      band: PRIMARY,
      expected: false,
    },
    {
      variant: CTA_VARIANT.SPLIT,
      card: SECONDARY,
      band: SECONDARY,
      expected: false,
    },
    {
      variant: CTA_VARIANT.CALLOUT,
      card: SECONDARY,
      band: PRIMARY,
      expected: true,
    },
    {
      variant: CTA_VARIANT.BANNER,
      card: PRIMARY,
      band: PRIMARY,
      expected: true,
    },
    {
      variant: CTA_VARIANT.CALLOUT,
      card: undefined,
      band: undefined,
      expected: true,
    },
  ])(
    'answers $expected for a $band band behind a $card card on $variant',
    ({ variant, card, band, expected }) => {
      expect(
        isCtaBandToneContrasting(
          mockFieldScope({
            parent: { variant, brandVariant: card },
            value: band,
          }),
        ),
      ).toBe(expected);
    },
  );
});
