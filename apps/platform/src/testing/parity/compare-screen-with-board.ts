import {
  PARITY_ANCHOR_ATTRIBUTE,
  PARITY_NAME_ATTRIBUTE,
  PARITY_ROOT_ATTRIBUTE,
} from '@platform/constants/parity';
import {
  PREVIEW_DEVICE_WIDTH,
  type TPreviewDevice,
} from '@platform/constants/preview';
import type { TMaybeNull } from '@shinefold/config';
import type { Locator } from 'vitest/browser';

import { diffParityMeasures } from './diff-parity-measures';
import { loadBoardFrame } from './load-board-frame';
import { measureParityElement } from './measure-parity-element';
import type { TParityProperty } from './parity-types';

export type TParityAnchor = {
  name: string;
  locator: Locator;
};

export type TParityElement = {
  name: string;
  locator: Locator;
  anchor?: TParityAnchor;
  skipped?: readonly TParityProperty[];
};

export type TCompareScreenWithBoardOptions = {
  boardHtml: string;
  device: TPreviewDevice;
  elements: TParityElement[];
};

const ROOT_SELECTOR = `[${PARITY_ROOT_ATTRIBUTE}]`;

const nameSelector = (attribute: string, name: string) =>
  `[${attribute}="${CSS.escape(name)}"]`;

const requireAnchor = (
  element: TMaybeNull<Element>,
  side: string,
  name: string,
) => {
  if (!element) {
    throw new Error(
      `The ${side} has no ${PARITY_ANCHOR_ATTRIBUTE}="${name}" element.`,
    );
  }
  return element;
};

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
  // Text shown after the first render can bring a font face that is still loading.
  await document.fonts.ready;
  const boardRoot = board.querySelector(ROOT_SELECTOR);
  if (!boardRoot) {
    throw new Error(`The board has no ${PARITY_ROOT_ATTRIBUTE} element.`);
  }
  screenRoot.style.width = `${boardRoot.getBoundingClientRect().width}px`;
  const boardOrigin = (anchor?: TParityAnchor) =>
    anchor
      ? requireAnchor(
          boardRoot.querySelector(
            nameSelector(PARITY_ANCHOR_ATTRIBUTE, anchor.name),
          ),
          'board',
          anchor.name,
        )
      : boardRoot;
  const screenOrigin = (anchor?: TParityAnchor) =>
    anchor
      ? requireAnchor(anchor.locator.query(), 'screen', anchor.name)
      : screenRoot;
  const failures = elements.flatMap(({ name, locator, anchor, skipped }) =>
    diffParityMeasures(
      name,
      measureParityElement(
        boardRoot.querySelector(nameSelector(PARITY_NAME_ATTRIBUTE, name)),
        boardOrigin(anchor),
      ),
      measureParityElement(locator.query(), screenOrigin(anchor)),
      skipped,
    ),
  );
  return { failures, frame, screenRoot };
};
