import { BRAND_VARIANT, DISPLAY_MODE } from '@shinefold/config';
import type { TRawLogoWallModule } from '@shinefold/service/features/modules/logo-wall/adaptor/transformer';
import { mockRawSanityImage } from '@shinefold/service/testing/shared/image';
import { mockRawModuleHeadingBlock } from '@shinefold/service/testing/shared/localized';

type TRawLogoItem = NonNullable<TRawLogoWallModule['logos']>[number];

export function mockRawLogoImage(): TRawLogoItem['image'] {
  const { asset, hotspot, crop } = mockRawSanityImage();

  return { asset, hotspot, crop };
}

export function mockRawLogoItem(
  overrides: Partial<TRawLogoItem> = {},
): TRawLogoItem {
  return {
    _key: 'block-logo-1',
    name: 'Acme Corp',
    image: mockRawLogoImage(),
    imageDark: null,
    link: null,
    ...overrides,
  };
}

export function mockRawLogoWallModule(
  overrides: Partial<TRawLogoWallModule> = {},
): TRawLogoWallModule {
  return {
    brandVariant: BRAND_VARIANT.PRIMARY,
    headingBlock: mockRawModuleHeadingBlock('Trusted by'),
    logos: [
      mockRawLogoItem(),
      mockRawLogoItem({ _key: 'block-logo-2' }),
      mockRawLogoItem({ _key: 'block-logo-3' }),
    ],
    ctaButtons: null,
    displayMode: DISPLAY_MODE.GRID,
    contentAlignment: null,
    layout: null,
    ...overrides,
  };
}
