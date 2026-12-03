import {
  PREVIEW_DEVICE_WIDTH,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { commands, page } from 'vitest/browser';

import {
  compareScreenWithBoard,
  type TParityElement,
} from './compare-screen-with-board';

export type TExpectScreenMatchesBoardOptions = {
  board: string;
  device: TPreviewDevice;
  elements: TParityElement[];
  outdatedOnBoard?: string[];
};

export const expectScreenMatchesBoard = async ({
  board,
  device,
  elements,
  outdatedOnBoard = [],
}: TExpectScreenMatchesBoardOptions) => {
  const { failures, frame, screenRoot } = await compareScreenWithBoard({
    boardHtml: await commands.readParityBoard(board),
    device,
    elements,
  });
  // A screenshot paints only what the viewport holds, so it grows to the whole page first.
  await page.viewport(
    PREVIEW_DEVICE_WIDTH[device],
    document.documentElement.scrollHeight,
  );
  await commands.writeParityResult({
    screen: expect.getState().currentTestName ?? board,
    board,
    device,
    elements: elements.map(({ name }) => name),
    outdated: outdatedOnBoard,
    failures,
    boardShot: await page.screenshot({ element: frame, save: false }),
    screenShot: await page.screenshot({ element: screenRoot, save: false }),
  });
  expect(failures).toStrictEqual([]);
};
