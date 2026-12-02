import { IMAGE_CENTRE, SHARE_IMAGE_SIZE } from '@web/constants/share-image';
import sharp from 'sharp';

import { cutShareImage, toShareImageFrame } from './cut-share-image';

const MOCK_SQUARE = { width: 1000, height: 1000 };
const MOCK_PANORAMA = { width: 4000, height: 1000 };
const MOCK_CENTRE = { x: IMAGE_CENTRE, y: IMAGE_CENTRE };
const MOCK_RED = { r: 255, g: 0, b: 0 };
const MOCK_BLUE = { r: 0, g: 0, b: 255 };
const MOCK_RED_CHANNEL = 0;
const MOCK_BLUE_CHANNEL = 2;

const twoToneImage = async (): Promise<ArrayBuffer> => {
  const half = { width: MOCK_PANORAMA.width / 2, height: MOCK_PANORAMA.height };
  const tile = (background: typeof MOCK_RED) =>
    sharp({ create: { ...half, channels: 3, background } })
      .png()
      .toBuffer();
  const file = await sharp({
    create: { ...MOCK_PANORAMA, channels: 3, background: MOCK_RED },
  })
    .composite([{ input: await tile(MOCK_BLUE), left: half.width, top: 0 }])
    .png()
    .toBuffer();
  return new Uint8Array(file).buffer;
};

describe(toShareImageFrame, () => {
  it('keeps the full width of an image taller than the frame', () => {
    expect(toShareImageFrame(MOCK_SQUARE, MOCK_CENTRE)).toEqual({
      left: 0,
      top: 238,
      width: 1000,
      height: 525,
    });
  });

  it('keeps the full height of an image wider than the frame', () => {
    expect(toShareImageFrame(MOCK_PANORAMA, MOCK_CENTRE)).toEqual({
      left: 1048,
      top: 0,
      width: 1905,
      height: 1000,
    });
  });

  it('follows the focal point across the image', () => {
    expect(
      toShareImageFrame(MOCK_SQUARE, { x: IMAGE_CENTRE, y: 0.3 }).top,
    ).toBe(38);
  });

  it.each([
    { edge: 'top', focalPoint: { x: IMAGE_CENTRE, y: 0 }, top: 0 },
    { edge: 'bottom', focalPoint: { x: IMAGE_CENTRE, y: 1 }, top: 475 },
  ])('stops at the $edge edge of the image', ({ focalPoint, top }) => {
    expect(toShareImageFrame(MOCK_SQUARE, focalPoint).top).toBe(top);
  });
});

describe(cutShareImage, () => {
  it('answers a JPEG at the share-image size', async () => {
    const image = await cutShareImage(await twoToneImage(), MOCK_CENTRE);

    expect(await sharp(image).metadata()).toMatchObject({
      format: 'jpeg',
      width: SHARE_IMAGE_SIZE.WIDTH,
      height: SHARE_IMAGE_SIZE.HEIGHT,
    });
  });

  it.each([
    { side: 'left', x: 0, shown: MOCK_RED_CHANNEL, hidden: MOCK_BLUE_CHANNEL },
    { side: 'right', x: 1, shown: MOCK_BLUE_CHANNEL, hidden: MOCK_RED_CHANNEL },
  ])(
    'shows only the $side half for a focal point at that edge',
    async ({ x, shown, hidden }) => {
      const image = await cutShareImage(await twoToneImage(), {
        x,
        y: IMAGE_CENTRE,
      });

      const { channels } = await sharp(image).stats();

      expect(channels[shown]?.min).toBeGreaterThan(channels[hidden]!.max);
    },
  );
});
