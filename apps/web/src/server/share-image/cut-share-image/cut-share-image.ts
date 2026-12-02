import type { ISanityImageHotspot } from '@shinefold/config';
import {
  SHARE_IMAGE_BACKGROUND,
  SHARE_IMAGE_SIZE,
} from '@web/constants/share-image';
import { clamp } from 'remeda';
import sharp, { type Region } from 'sharp';

export type TShareImageFocalPoint = Pick<ISanityImageHotspot, 'x' | 'y'>;

type TImageSize = { width: number; height: number };

const SHARE_IMAGE_ASPECT_RATIO =
  SHARE_IMAGE_SIZE.WIDTH / SHARE_IMAGE_SIZE.HEIGHT;

const centredOffset = (focus: number, extent: number, frame: number): number =>
  clamp(Math.round(focus * extent - frame / 2), {
    min: 0,
    max: extent - frame,
  });

export const toShareImageFrame = (
  { width, height }: TImageSize,
  { x, y }: TShareImageFocalPoint,
): Region => {
  const frameWidth = Math.min(
    width,
    Math.round(height * SHARE_IMAGE_ASPECT_RATIO),
  );
  const frameHeight = Math.min(
    height,
    Math.round(width / SHARE_IMAGE_ASPECT_RATIO),
  );

  return {
    left: centredOffset(x, width, frameWidth),
    top: centredOffset(y, height, frameHeight),
    width: frameWidth,
    height: frameHeight,
  };
};

export const cutShareImage = async (
  file: ArrayBuffer,
  focalPoint: TShareImageFocalPoint,
): Promise<Buffer> => {
  const image = sharp(Buffer.from(file), { autoOrient: true });
  const { autoOrient } = await image.metadata();

  return image
    .extract(toShareImageFrame(autoOrient, focalPoint))
    .resize(SHARE_IMAGE_SIZE.WIDTH, SHARE_IMAGE_SIZE.HEIGHT)
    .flatten({ background: SHARE_IMAGE_BACKGROUND })
    .jpeg()
    .toBuffer();
};
