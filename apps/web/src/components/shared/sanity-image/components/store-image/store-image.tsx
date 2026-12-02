import type { ISanityImage, ISanityImageHotspot } from '@shinefold/config';
import type { ISanityImageProps } from '@web/components/shared/sanity-image/sanity-image';
import { isSvgUrl } from '@web/utils/is-svg-url';
import Image from 'next/image';

const CENTRE_FOCAL_POINT: Pick<ISanityImageHotspot, 'x' | 'y'> = {
  x: 0.5,
  y: 0.5,
};

const toPercent = (fraction: number): string => `${fraction * 100}%`;

const toHeight = (
  { dimensions }: ISanityImage,
  width: number,
  height: ISanityImageProps['height'],
): number =>
  height ?? (dimensions ? Math.round(width / dimensions.aspectRatio) : width);

export const StoreImage = ({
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
  const { url, lqip, hotspot } = image;
  const { x, y } = hotspot ?? CENTRE_FOCAL_POINT;
  const blurDataURL = priority ? undefined : lqip;

  return (
    <Image
      src={url}
      alt={alt ?? image.alt}
      width={width}
      height={toHeight(image, width, height)}
      sizes={sizes}
      loading={loading}
      preload={priority}
      fetchPriority={priority ? 'high' : undefined}
      placeholder={blurDataURL ? 'blur' : 'empty'}
      blurDataURL={blurDataURL}
      unoptimized={isSvgUrl(url)}
      className={className}
      style={{
        objectFit: mode,
        objectPosition: `${toPercent(x)} ${toPercent(y)}`,
      }}
    />
  );
};
