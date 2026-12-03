import {
  PARITY_PRESENCE,
  PARITY_PRESENCE_PROPERTY,
} from '@platform/constants/parity';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { commands, page } from 'vitest/browser';

import { compareScreenWithBoard } from './compare-screen-with-board';
import { expectScreenMatchesBoard } from './expect-screen-matches-board';
import { renderScreen } from './render-screen';

const MOCK_BOARD_PATH =
  'apps/platform/src/testing/parity/fixtures/tile-board.html';
const MOCK_TILE = 'tile';
const MOCK_TILE_CLASS = 'parity-fixture-tile';
const MOCK_STYLE_END = '</style>';
const MOCK_GROUP = 'group';
const MOCK_TILE_MARKUP =
  '<div class="parity-fixture-tile" data-parity="tile">Tile</div>';

const readBoard = () => commands.readParityBoard(MOCK_BOARD_PATH);

const withBoardCss = (board: string, css: string) =>
  board.replace(MOCK_STYLE_END, `.${MOCK_TILE_CLASS}{${css}}${MOCK_STYLE_END}`);

const inShiftedGroup = (board: string) =>
  board.replace(
    MOCK_TILE_MARKUP,
    `<section data-parity-anchor="${MOCK_GROUP}" style="margin-top:40px">${MOCK_TILE_MARKUP}</section>`,
  );

const renderTile = async (board: string, hasTile = true) => {
  const boardStyle =
    new DOMParser().parseFromString(board, 'text/html').querySelector('style')
      ?.textContent ?? '';
  await renderScreen(
    <>
      <style>{boardStyle}</style>
      <section data-testid={MOCK_GROUP}>
        {hasTile && (
          <div className={MOCK_TILE_CLASS} data-testid={MOCK_TILE}>
            Tile
          </div>
        )}
      </section>
    </>,
    PREVIEW_DEVICE.DESKTOP,
  );
};

const tileElements = () => [
  { name: MOCK_TILE, locator: page.getByTestId(MOCK_TILE) },
];

const compareTile = async (board: string, hasTile = true) => {
  await renderTile(await readBoard(), hasTile);
  const { failures } = await compareScreenWithBoard({
    boardHtml: board,
    device: PREVIEW_DEVICE.DESKTOP,
    elements: tileElements(),
  });
  return failures;
};

describe(compareScreenWithBoard.name, () => {
  it('passes a screen that matches its board', async () => {
    expect(await compareTile(await readBoard())).toStrictEqual([]);
  });

  it.each([
    ['moved 2px', 'margin-top:2px', 'top'],
    ['a different font size', 'font-size:16px', 'font-size'],
    ['a different colour', 'color:#b42318', 'color'],
  ])(
    'fails an element drawn with %s and names both values',
    async (_change, css, property) => {
      const failures = await compareTile(withBoardCss(await readBoard(), css));

      expect(failures).toStrictEqual([
        expect.objectContaining({
          element: MOCK_TILE,
          property,
          board: expect.anything(),
          screen: expect.anything(),
        }),
      ]);
      const [failure] = failures;
      expect(failure?.board).not.toBe(failure?.screen);
    },
  );

  it('measures an anchored element from its anchor on both sides', async () => {
    const board = inShiftedGroup(await readBoard());
    await renderTile(board);

    const { failures } = await compareScreenWithBoard({
      boardHtml: board,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: MOCK_TILE,
          locator: page.getByTestId(MOCK_TILE),
          anchor: { name: MOCK_GROUP, locator: page.getByTestId(MOCK_GROUP) },
        },
      ],
    });

    expect(failures).toStrictEqual([]);
  });

  it('leaves a skipped property out of the comparison', async () => {
    const board = withBoardCss(await readBoard(), 'width:200px');
    await renderTile(await readBoard());

    const { failures } = await compareScreenWithBoard({
      boardHtml: board,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: MOCK_TILE,
          locator: page.getByTestId(MOCK_TILE),
          skipped: ['width'],
        },
      ],
    });

    expect(failures).toStrictEqual([]);
  });

  it('fails an element the board does not carry', async () => {
    const board = (await readBoard()).replace(`"${MOCK_TILE}"`, '"other"');

    expect(await compareTile(board)).toStrictEqual([
      {
        element: MOCK_TILE,
        property: PARITY_PRESENCE_PROPERTY,
        board: PARITY_PRESENCE.ABSENT,
        screen: PARITY_PRESENCE.PRESENT,
      },
    ]);
  });

  it('fails an element the screen does not render', async () => {
    expect(await compareTile(await readBoard(), false)).toStrictEqual([
      {
        element: MOCK_TILE,
        property: PARITY_PRESENCE_PROPERTY,
        board: PARITY_PRESENCE.PRESENT,
        screen: PARITY_PRESENCE.ABSENT,
      },
    ]);
  });
});

describe(expectScreenMatchesBoard.name, () => {
  it('passes a screen that matches the board file', async () => {
    await renderTile(await readBoard());

    await expectScreenMatchesBoard({
      board: MOCK_BOARD_PATH,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: tileElements(),
    });
  });
});
