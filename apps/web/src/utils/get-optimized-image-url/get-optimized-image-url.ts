import { isSvgUrl } from '@web/utils/is-svg-url';
import { getImageProps } from 'next/image';

export interface IOptimizedImageUrlOptions {
  url: string;
  width: number;
  height: number;
}

export const getOptimizedImageUrl = ({
  url,
  width,
  height,
}: IOptimizedImageUrlOptions): string =>
  getImageProps({
    src: url,
    alt: '',
    width,
    height,
    unoptimized: isSvgUrl(url),
  }).props.src;
