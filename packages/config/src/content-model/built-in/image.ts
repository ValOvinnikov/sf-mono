import {
  contentType,
  field,
  type TNamedField,
} from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';

export const imageHotspotType = contentType({
  name: 'sanity.imageHotspot',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: ['x', 'y', 'height', 'width'].map((name) => field.number(name)),
});

export const imageCropType = contentType({
  name: 'sanity.imageCrop',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: ['top', 'bottom', 'left', 'right'].map((name) => field.number(name)),
});

type TUnknownValueEntry = { name: string; isUnknown: true };

export type TImageValueEntry = TNamedField | TUnknownValueEntry;

export const imageValueFields: readonly TImageValueEntry[] = [
  field.reference('asset', { to: ['sanity.imageAsset'] }),
  { name: 'media', isUnknown: true },
  field.named(imageHotspotType.name, { name: 'hotspot' }),
  field.named(imageCropType.name, { name: 'crop' }),
];
