import { type Locator, userEvent } from 'vitest/browser';

export const clickThenUnhover = async (target: Locator) => {
  await userEvent.click(target);
  await userEvent.unhover(target);
};
