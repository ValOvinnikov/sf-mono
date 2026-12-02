import { SHARE_IMAGE_SIZE } from '@web/constants/share-image';
import sharp from 'sharp';

import { cutShareImage, toShareImageFrame } from './cut-share-image';

const SQUARE = { width: 1000, height: 1000 };
const PANORAMA = { width: 4000, height: 1000 };
const CENTRE = { x: 0.5, y: 0.5 };
const RED = { r: 255, g: 0, b: 0 };
const BLUE = { r: 0, g: 0, b: 255 };
const RED_CHANNEL = 0;
const BLUE_CHANNEL = 2;

const twoToneImage = async (): Promise<ArrayBuffer> => {
  const half = { width: PANORAMA.width / 2, height: PANORAMA.height };
  const tile = (background: typeof RED) =>
    sharp({ create: { ...half, channels: 3, background } })
      .png()
      .toBuffer();
  const file = await sharp({
    create: { ...PANORAMA, channels: 3, background: RED },
  })
    .composite([{ input: await tile(BLUE), left: half.width, top: 0 }])
    .png()
    .toBuffer();
  return new Uint8Array(file).buffer;
};

describe(toShareImageFrame, () => {
  it('keeps the full width of an image taller than the frame', () => {
    expect(toShareImageFrame(SQUARE, CENTRE)).toEqual({
      left: 0,
      top: 238,
      width: 1000,
      height: 525,
    });
  });

  it('keeps the full height of an image wider than the frame', () => {
    expect(toShareImageFrame(PANORAMA, CENTRE)).toEqual({
      left: 1048,
      top: 0,
      width: 1905,
      height: 1000,
    });
  });

  it('follows the focal point across the image', () => {
    expect(toShareImageFrame(SQUARE, { x: 0.5, y: 0.3 }).top).toBe(38);
  });

  it.each([
    { edge: 'top', focalPoint: { x: 0.5, y: 0 }, top: 0 },
    { edge: 'bottom', focalPoint: { x: 0.5, y: 1 }, top: 475 },
  ])('stops at the $edge edge of the image', ({ focalPoint, top }) => {
    expect(toShareImageFrame(SQUARE, focalPoint).top).toBe(top);
  });
});

describe(cutShareImage, () => {
  it('answers a JPEG at the share-image size', async () => {
    const image = await cutShareImage(await twoToneImage(), CENTRE);

    expect(await sharp(image).metadata()).toMatchObject({
      format: 'jpeg',
      width: SHARE_IMAGE_SIZE.WIDTH,
      height: SHARE_IMAGE_SIZE.HEIGHT,
    });
  });

  it.each([
    { side: 'left', x: 0, shown: RED_CHANNEL, hidden: BLUE_CHANNEL },
    { side: 'right', x: 1, shown: BLUE_CHANNEL, hidden: RED_CHANNEL },
  ])(
    'shows only the $side half for a focal point at that edge',
    async ({ x, shown, hidden }) => {
      const image = await cutShareImage(await twoToneImage(), { x, y: 0.5 });

      const { channels } = await sharp(image).stats();

      expect(channels[shown]?.min).toBeGreaterThan(channels[hidden]!.max);
    },
  );
});
