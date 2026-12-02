import type {
  ISanityImage,
  ISanityImageHotspot,
  TMaybeUndefined,
} from '@shinefold/config';
import { toObjectPosition } from '@shinefold/utils/object-position';
import type {
  TImageLoading,
  TImageMode,
} from '@web/components/shared/sanity-image/types';
import { isSvgUrl } from '@web/utils/is-svg-url';
import Image from 'next/image';
import type { CSSProperties } from 'react';

export interface IStoreImageProps {
  image: ISanityImage;
  focalPoint: ISanityImageHotspot;
  width: number;
  height: TMaybeUndefined<number>;
  mode: TImageMode;
  sizes: TMaybeUndefined<string>;
  loading: TImageLoading;
  fetchPriority: TMaybeUndefined<'high'>;
  preview: TMaybeUndefined<string>;
  className: TMaybeUndefined<string>;
  alt: string;
}

const toObjectFit = (
  mode: IStoreImageProps['mode'],
  focalPoint: ISanityImageHotspot,
): CSSProperties =>
  mode === 'cover'
    ? { objectFit: mode, objectPosition: toObjectPosition(focalPoint) }
    : { objectFit: mode };

export const StoreImage = ({
  image: { url, dimensions },
  focalPoint,
  width,
  height,
  mode,
  sizes,
  loading,
  fetchPriority,
  preview,
  className,
  alt,
}: IStoreImageProps) => (
  <Image
    src={url}
    alt={alt}
    width={width}
    height={
      height ??
      (dimensions ? Math.round(width / dimensions.aspectRatio) : width)
    }
    sizes={sizes}
    loading={loading}
    preload={Boolean(fetchPriority)}
    fetchPriority={fetchPriority}
    placeholder={preview ? 'blur' : 'empty'}
    blurDataURL={preview}
    unoptimized={isSvgUrl(url)}
    className={className}
    style={toObjectFit(mode, focalPoint)}
  />
);
