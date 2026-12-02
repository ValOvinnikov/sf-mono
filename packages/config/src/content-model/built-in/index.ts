import type { TContentType } from '@shinefold/config/content-model/format';

import { imageCropType, imageHotspotType } from './image';
import { slugType } from './slug';

export * from './image';
export * from './slug';

export const builtInContentTypes: readonly TContentType[] = [
  slugType,
  imageHotspotType,
  imageCropType,
];
