import { isSvgUrl } from './is-svg-url';

describe(isSvgUrl, () => {
  it.each([
    'https://store.public.blob.vercel-storage.com/logo.svg',
    'https://store.public.blob.vercel-storage.com/LOGO.SVG',
    '/starter-images/placeholder-logo.svg',
    'https://store.public.blob.vercel-storage.com/logo.svg?v=2',
  ])('recognises %s as an SVG', (url) => {
    expect(isSvgUrl(url)).toBe(true);
  });

  it.each([
    'https://store.public.blob.vercel-storage.com/photo.jpg',
    'https://store.public.blob.vercel-storage.com/svg/photo.png',
    '/starter-images/photo.webp',
  ])('treats %s as a raster image', (url) => {
    expect(isSvgUrl(url)).toBe(false);
  });
});
