'use client';

// `sanity-image` holds state for its LQIP blur-up, so it needs a client boundary.
import type {
  ISanityImage,
  ISanityImageCrop,
  ISanityImageHotspot,
  TMaybeUndefined,
} from '@shinefold/config';
import { isUndefined } from '@shinefold/utils/primitives';
import { useSanityImageBaseUrl } from '@web/context/sanity-image-base-url-provider';
import { SanityImage as SanityImageBase } from 'sanity-image';

import { StoreImage } from './components/store-image';
import type { TImageLoading, TImageMode } from './types';

export interface ISanityImageProps {
  image: ISanityImage;
  width: number;
  height?: number;
  mode?: TImageMode;
  sizes?: string;
  loading?: TImageLoading;
  priority?: boolean;
  className?: string;
  alt?: string;
}

// Without a hotspot `sanity-image` uses an entropy crop, which can land off-centre.
const toCenterFocalPoint = (
  crop: TMaybeUndefined<ISanityImageCrop>,
): ISanityImageHotspot => {
  const { top = 0, bottom = 0, left = 0, right = 0 } = crop ?? {};

  return {
    x: left + (1 - left - right) / 2,
    y: top + (1 - top - bottom) / 2,
    width: 1,
    height: 1,
  };
};

export const SanityImage = ({
  image,
  width,
  height,
  mode = 'cover',
  sizes,
  loading = 'eager',
  priority = false,
  className,
  alt,
}: ISanityImageProps) => {
  const baseUrl = useSanityImageBaseUrl();
  const isStoreImage = isUndefined(baseUrl);
  const focalPoint =
    image.hotspot ?? toCenterFocalPoint(isStoreImage ? undefined : image.crop);
  const fetchPriority = priority ? 'high' : undefined;
  // A preview gates the full-size swap on hydration, which would delay the LCP image.
  const preview = priority ? undefined : image.lqip;
  const resolvedAlt = alt ?? image.alt;

  if (isStoreImage) {
    return (
      <StoreImage
        image={image}
        focalPoint={focalPoint}
        width={width}
        height={height}
        mode={mode}
        sizes={sizes}
        loading={loading}
        fetchPriority={fetchPriority}
        preview={preview}
        className={className}
        alt={resolvedAlt}
      />
    );
  }

  return (
    <SanityImageBase
      id={image.assetId}
      baseUrl={baseUrl}
      hotspot={focalPoint}
      crop={image.crop}
      preview={preview}
      width={width}
      height={height}
      mode={mode}
      sizes={sizes}
      loading={loading}
      fetchPriority={fetchPriority}
      className={className}
      alt={resolvedAlt}
    />
  );
};
