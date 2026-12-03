import type { Locator } from 'vitest/browser';

export const boxOf = (locator: Locator) =>
  locator.element().getBoundingClientRect();

export const isOnOneLine = (first: DOMRect, second: DOMRect) =>
  first.top < second.bottom && second.top < first.bottom;
