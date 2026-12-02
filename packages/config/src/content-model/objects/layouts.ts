import {
  containerWidthField,
  isVariantDocument,
  spacingAndDividerFields,
} from '@shinefold/config/content-model/fields';
import { contentType } from '@shinefold/config/content-model/format';

import {
  CONTAINER_WIDTH,
  CONTENT_TYPE_KIND,
  CTA_VARIANT,
  HERO_VARIANT,
} from '@shinefold/config/constants';

const withContainerWidth = (
  spacingAndDividers: ReturnType<typeof spacingAndDividerFields>,
  width: ReturnType<typeof containerWidthField>,
) => [...spacingAndDividers.slice(0, 2), width, ...spacingAndDividers.slice(2)];

const isCtaBanner = isVariantDocument(CTA_VARIANT.BANNER);

export const layoutType = contentType({
  name: 'layout',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: withContainerWidth(spacingAndDividerFields(), containerWidthField()),
});

export const heroLayoutType = contentType({
  name: 'heroLayout',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: spacingAndDividerFields({
    dividerHidden: isVariantDocument(HERO_VARIANT.BANNER),
  }),
});

export const wideLayoutType = contentType({
  name: 'wideLayout',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: withContainerWidth(
    spacingAndDividerFields(),
    containerWidthField({
      values: [CONTAINER_WIDTH.WIDE, CONTAINER_WIDTH.FULL],
    }),
  ),
});

export const ctaLayoutType = contentType({
  name: 'ctaLayout',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: withContainerWidth(
    spacingAndDividerFields({ dividerHidden: isCtaBanner }),
    containerWidthField({ isHidden: isCtaBanner }),
  ),
});
