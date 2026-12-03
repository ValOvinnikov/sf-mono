import {
  PARITY_NAME_ATTRIBUTE,
  PARITY_ROOT_ATTRIBUTE,
} from '@platform/constants/parity';
import {
  PREVIEW_DEVICE_WIDTH,
  type TPreviewDevice,
} from '@platform/constants/preview';
import type { Locator } from 'vitest/browser';

import { diffParityMeasures } from './diff-parity-measures';
import { loadBoardFrame } from './load-board-frame';
import { measureParityElement } from './measure-parity-element';

export type TParityElement = {
  name: string;
  locator: Locator;
};

export type TCompareScreenWithBoardOptions = {
  boardHtml: string;
  device: TPreviewDevice;
  elements: TParityElement[];
};

const ROOT_SELECTOR = `[${PARITY_ROOT_ATTRIBUTE}]`;

export const compareScreenWithBoard = async ({
  boardHtml,
  device,
  elements,
}: TCompareScreenWithBoardOptions) => {
  const screenRoot = document.querySelector<HTMLElement>(ROOT_SELECTOR);
  if (!screenRoot) {
    throw new Error(`The screen has no ${PARITY_ROOT_ATTRIBUTE} element.`);
  }
  const { frame, board } = await loadBoardFrame(
    boardHtml,
    PREVIEW_DEVICE_WIDTH[device],
  );
  const boardRoot = board.querySelector(ROOT_SELECTOR);
  if (!boardRoot) {
    throw new Error(`The board has no ${PARITY_ROOT_ATTRIBUTE} element.`);
  }
  screenRoot.style.width = `${boardRoot.getBoundingClientRect().width}px`;
  const failures = elements.flatMap(({ name, locator }) =>
    diffParityMeasures(
      name,
      measureParityElement(
        boardRoot.querySelector(
          `[${PARITY_NAME_ATTRIBUTE}="${CSS.escape(name)}"]`,
        ),
        boardRoot,
      ),
      measureParityElement(locator.query(), screenRoot),
    ),
  );
  return { failures, frame, screenRoot };
};
