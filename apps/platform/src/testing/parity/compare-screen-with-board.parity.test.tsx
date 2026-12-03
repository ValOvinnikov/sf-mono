import {
  PARITY_NAME_ATTRIBUTE,
  PARITY_PRESENCE,
  PARITY_ROOT_ATTRIBUTE,
} from '@platform/constants/parity';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { page } from 'vitest/browser';

import { compareScreenWithBoard } from './compare-screen-with-board';
import { renderScreen } from './render-screen';

const TILE = 'tile';
const TILE_CLASS = 'parity-fixture-tile';
const TILE_CSS = `.${TILE_CLASS}{box-sizing:border-box;width:120px;height:40px;padding:8px;font-size:14px;line-height:20px;font-weight:600;color:#12141a;background:#fff1c2;border:1px solid #e5e7eb;border-radius:8px}`;
const ROOT_CSS = `[${PARITY_ROOT_ATTRIBUTE}]{box-sizing:border-box;padding:26px}`;

const boardHtml = (extraCss = '', name = TILE) =>
  `<!doctype html><html><head><style>${ROOT_CSS}${TILE_CSS}${extraCss}</style></head><body><main ${PARITY_ROOT_ATTRIBUTE}><div class="${TILE_CLASS}" ${PARITY_NAME_ATTRIBUTE}="${name}">Tile</div></main></body></html>`;

const compareTile = async (board: string) => {
  await renderScreen(
    <>
      <style>{TILE_CSS}</style>
      <div className={TILE_CLASS} data-testid={TILE}>
        Tile
      </div>
    </>,
    PREVIEW_DEVICE.DESKTOP,
  );
  const { failures } = await compareScreenWithBoard({
    boardHtml: board,
    device: PREVIEW_DEVICE.DESKTOP,
    elements: [{ name: TILE, locator: page.getByTestId(TILE) }],
  });
  return failures;
};

describe(compareScreenWithBoard.name, () => {
  it('passes a screen that matches its board', async () => {
    expect(await compareTile(boardHtml())).toStrictEqual([]);
  });

  it.each([
    ['moved 2px', 'margin-top:2px', 'top'],
    ['a different font size', 'font-size:16px', 'font-size'],
    ['a different colour', 'color:#b42318', 'color'],
  ])(
    'fails an element drawn with %s and names both values',
    async (_change, css, property) => {
      const failures = await compareTile(boardHtml(`.${TILE_CLASS}{${css}}`));

      expect(failures).toStrictEqual([
        expect.objectContaining({
          element: TILE,
          property,
          board: expect.anything(),
          screen: expect.anything(),
        }),
      ]);
      const [failure] = failures;
      expect(failure?.board).not.toBe(failure?.screen);
    },
  );

  it('fails an element the board does not carry', async () => {
    expect(await compareTile(boardHtml('', 'other'))).toStrictEqual([
      {
        element: TILE,
        property: 'element',
        board: PARITY_PRESENCE.ABSENT,
        screen: PARITY_PRESENCE.PRESENT,
      },
    ]);
  });

  it('fails an element the screen does not render', async () => {
    await renderScreen(<div />, PREVIEW_DEVICE.DESKTOP);

    const { failures } = await compareScreenWithBoard({
      boardHtml: boardHtml(),
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [{ name: TILE, locator: page.getByTestId(TILE) }],
    });

    expect(failures).toStrictEqual([
      {
        element: TILE,
        property: 'element',
        board: PARITY_PRESENCE.PRESENT,
        screen: PARITY_PRESENCE.ABSENT,
      },
    ]);
  });
});
