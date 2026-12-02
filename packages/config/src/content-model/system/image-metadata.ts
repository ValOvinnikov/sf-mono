import { contentType, field } from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';

const PALETTE_SWATCH_TYPE = 'sanity.imagePaletteSwatch';

const PALETTE_SWATCHES = [
  'darkMuted',
  'lightVibrant',
  'darkVibrant',
  'vibrant',
  'dominant',
  'lightMuted',
  'muted',
];

export const geopointType = contentType({
  name: 'geopoint',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: ['lat', 'lng', 'alt'].map((name) => field.number(name)),
});

export const imageDimensionsType = contentType({
  name: 'sanity.imageDimensions',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: ['height', 'width', 'aspectRatio'].map((name) => field.number(name)),
});

export const imagePaletteSwatchType = contentType({
  name: PALETTE_SWATCH_TYPE,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [
    field.string('background'),
    field.string('foreground'),
    field.number('population'),
    field.string('title'),
  ],
});

export const imagePaletteType = contentType({
  name: 'sanity.imagePalette',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: PALETTE_SWATCHES.map((name) =>
    field.named(PALETTE_SWATCH_TYPE, { name }),
  ),
});

export const imageMetadataType = contentType({
  name: 'sanity.imageMetadata',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [
    field.named(geopointType.name, { name: 'location' }),
    field.named(imageDimensionsType.name, { name: 'dimensions' }),
    field.named(imagePaletteType.name, { name: 'palette' }),
    field.string('lqip'),
    field.string('blurHash'),
    field.string('thumbHash'),
    field.boolean('hasAlpha'),
    field.boolean('isOpaque'),
  ],
});
