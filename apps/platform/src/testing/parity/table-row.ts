import { page } from 'vitest/browser';

export const rowWithText = (text: string) =>
  page.getByRole('row').filter({ hasText: text });

const overflowsSideways = (element: Element) =>
  element.scrollWidth > element.clientWidth;

export const isScrolledSideways = (regionName: string) =>
  [
    ...page.getByRole('region', { name: regionName }).elements(),
    document.documentElement,
  ].some(overflowsSideways);
