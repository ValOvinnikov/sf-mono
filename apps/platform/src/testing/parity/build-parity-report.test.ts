import { PARITY_BOARD } from '@platform/constants/parity';
import { PREVIEW_DEVICE } from '@platform/constants/preview';

import { buildParityReport, listBoardParityNames } from './build-parity-report';

const TILE = 'drop-tile';
const HEADING = 'heading';
const BOARD_FILE = 'Media.html';

describe(buildParityReport.name, () => {
  it('lists each board element no test covers', () => {
    const report = buildParityReport(
      [],
      [{ file: BOARD_FILE, names: [TILE, HEADING] }],
    );

    expect(report).toContain(`${BOARD_FILE}: ${TILE}, ${HEADING}`);
  });

  it('shows a failed element with both values', () => {
    const report = buildParityReport(
      [
        {
          screen: 'Media library',
          board: PARITY_BOARD.MEDIA,
          device: PREVIEW_DEVICE.DESKTOP,
          elements: [TILE],
          failures: [
            { element: TILE, property: 'height', board: 160, screen: 40 },
          ],
          boardShot: '',
          screenShot: '',
        },
      ],
      [],
    );

    expect(report).toContain(
      `<td>${TILE}</td><td>height</td><td>160</td><td>40</td>`,
    );
  });
});

describe(listBoardParityNames.name, () => {
  it('reads every data-parity name from a board', () => {
    expect(
      listBoardParityNames(
        `<main data-parity-root><h1 data-parity="${HEADING}">Media</h1><div data-parity="${TILE}"></div></main>`,
      ),
    ).toStrictEqual([HEADING, TILE]);
  });
});
