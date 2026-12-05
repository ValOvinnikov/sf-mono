import { type Locator, page } from 'vitest/browser';

export const boxOf = (locator: Locator) =>
  locator.element().getBoundingClientRect();

export const boxOfButton = (name: string) =>
  boxOf(page.getByRole('button', { name }));

export const boxOfText = (text: string) =>
  boxOf(page.getByText(text, { exact: true }));

export const isOnOneLine = (first: DOMRect, second: DOMRect) =>
  first.top < second.bottom && second.top < first.bottom;

export const elementAtCentreOf = ({ x, y, width, height }: DOMRect) =>
  document.elementFromPoint(x + width / 2, y + height / 2);
