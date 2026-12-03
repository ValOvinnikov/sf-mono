import {
  PARITY_BOARD_FILE,
  type TParityBoard,
} from '@platform/constants/parity';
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
  board: TParityBoard;
  device: TPreviewDevice;
  elements: TParityElement[];
};

export const expectScreenMatchesBoard = async ({
  board,
  device,
  elements,
}: TExpectScreenMatchesBoardOptions) => {
  const { failures, frame, screenRoot } = await compareScreenWithBoard({
    boardHtml: await commands.readParityBoard(PARITY_BOARD_FILE[board]),
    device,
    elements,
  });
  // A screenshot paints only what the viewport holds, so it grows to the whole page first.
  await page.viewport(
    PREVIEW_DEVICE_WIDTH[device],
    document.documentElement.scrollHeight,
  );
  await commands.writeParityResult({
    screen: expect.getState().currentTestName ?? PARITY_BOARD_FILE[board],
    board,
    device,
    elements: elements.map(({ name }) => name),
    failures,
    boardShot: await page.screenshot({ element: frame, save: false }),
    screenShot: await page.screenshot({ element: screenRoot, save: false }),
  });
  expect(failures).toStrictEqual([]);
};
