import { getOptimizedImageUrl } from './get-optimized-image-url';

const RASTER_URL = 'https://store.public.blob.vercel-storage.com/avatar.jpg';
const SVG_URL = '/starter-images/placeholder-logo.svg';
const SIZE_PX = 64;

describe(getOptimizedImageUrl, () => {
  it('routes a raster image through the optimizer at the requested size', () => {
    const url = new URL(
      getOptimizedImageUrl({
        url: RASTER_URL,
        width: SIZE_PX,
        height: SIZE_PX,
      }),
      RASTER_URL,
    );

    expect(url.searchParams.get('url')).toBe(RASTER_URL);
    expect(Number(url.searchParams.get('w'))).toBeGreaterThanOrEqual(SIZE_PX);
  });

  it('returns an SVG image unchanged', () => {
    expect(
      getOptimizedImageUrl({ url: SVG_URL, width: SIZE_PX, height: SIZE_PX }),
    ).toBe(SVG_URL);
  });
});
