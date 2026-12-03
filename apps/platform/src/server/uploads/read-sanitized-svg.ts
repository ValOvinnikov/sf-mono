import 'server-only';

import { sanitizeSvgMarkup } from '@platform/server/uploads/sanitize-svg-markup';
import type { TMaybeNull } from '@shinefold/config/types';
import { imageSize } from 'image-size';

export type TImageDimensions = { width: number; height: number };

type TSanitizedSvg = {
  bytes: Buffer;
  dimensions: TMaybeNull<TImageDimensions>;
};

const measureImage = (bytes: Buffer): TMaybeNull<TImageDimensions> => {
  try {
    const { width, height } = imageSize(bytes);
    return { width, height };
  } catch {
    return null;
  }
};

// `image-size` reads an SVG's size from its root `width`/`height` or `viewBox`, which is the size a browser renders it at.
export const readSanitizedSvg = async (
  markup: Buffer,
): Promise<TMaybeNull<TSanitizedSvg>> => {
  const clean = await sanitizeSvgMarkup(markup.toString('utf-8'));
  if (!clean) return null;
  const bytes = Buffer.from(clean, 'utf-8');
  return { bytes, dimensions: measureImage(bytes) };
};
