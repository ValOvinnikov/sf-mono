import { type Locator, page } from 'vitest/browser';

export const boxOf = (locator: Locator) =>
  locator.element().getBoundingClientRect();

export const boxOfButton = (name: string) =>
  boxOf(page.getByRole('button', { name }));

export const isOnOneLine = (first: DOMRect, second: DOMRect) =>
  first.top < second.bottom && second.top < first.bottom;
