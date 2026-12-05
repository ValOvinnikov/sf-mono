import { MEDIA_BOARD_PARITY_NAME } from '@platform/constants/parity';
import {
  PARITY_BOARD,
  PARITY_BOARD_PATH,
} from '@platform/constants/parity-board';
import { PREVIEW_DEVICE } from '@platform/constants/preview';

import { buildParityReport, listBoardParityNames } from './build-parity-report';

const MOCK_TILE = MEDIA_BOARD_PARITY_NAME.DROP_TILE;
const MOCK_TITLE = MEDIA_BOARD_PARITY_NAME.PAGE_TITLE;
const MOCK_SCREEN = 'Media library';
const MOCK_BOARD = PARITY_BOARD_PATH[PARITY_BOARD.MEDIA];

describe(buildParityReport.name, () => {
  it('lists each board element no test covers', () => {
    const report = buildParityReport(
      [],
      [
        {
          board: MOCK_BOARD,
          named: [MOCK_TILE, MOCK_TITLE],
          uncovered: [MOCK_TILE, MOCK_TITLE],
        },
      ],
    );

    expect(report).toContain(`${MOCK_BOARD}: ${MOCK_TILE}, ${MOCK_TITLE}`);
  });

  it('shows a failed element with both values', () => {
    const report = buildParityReport(
      [
        {
          screen: MOCK_SCREEN,
          board: MOCK_BOARD,
          device: PREVIEW_DEVICE.DESKTOP,
          elements: [MOCK_TILE],
          outdated: [],
          failures: [
            { element: MOCK_TILE, property: 'height', board: 160, screen: 40 },
          ],
          boardShot: '',
          screenShot: '',
        },
      ],
      [],
    );

    expect(report).toContain(
      `<td>${MOCK_TILE}</td><td>height</td><td>160</td><td>40</td>`,
    );
  });

  it('lists the elements the board draws out of date apart from the compared ones', () => {
    const report = buildParityReport(
      [
        {
          screen: MOCK_SCREEN,
          board: MOCK_BOARD,
          device: PREVIEW_DEVICE.PHONE,
          elements: [MOCK_TILE],
          outdated: [MOCK_TITLE],
          failures: [],
          boardShot: '',
          screenShot: '',
        },
      ],
      [],
    );

    expect(report).toContain(`Board out of date, not compared: ${MOCK_TITLE}`);
  });
});

describe(listBoardParityNames.name, () => {
  it('reads every data-parity name from a board', () => {
    expect(
      listBoardParityNames(
        `<main data-parity-root><h1 data-parity="${MOCK_TITLE}">Media</h1><div data-parity="${MOCK_TILE}"></div></main>`,
      ),
    ).toStrictEqual([MOCK_TITLE, MOCK_TILE]);
  });
});
