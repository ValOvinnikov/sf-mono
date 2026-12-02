import type { TContentType } from '@shinefold/config/content-model/format';

import { assetSourceDataType, fileAssetType, imageAssetType } from './asset';
import {
  geopointType,
  imageDimensionsType,
  imageMetadataType,
  imagePaletteSwatchType,
  imagePaletteType,
} from './image-metadata';
import { translationMetadataType } from './translation-metadata';

export const systemContentTypes: readonly TContentType[] = [
  translationMetadataType,
  imageAssetType,
  fileAssetType,
  imageMetadataType,
  imageDimensionsType,
  imagePaletteType,
  imagePaletteSwatchType,
  assetSourceDataType,
  geopointType,
];
