import { MediaDetailPanel } from '@platform/components/features/content-editor/media/media-detail-panel';
import { PARITY_BOARD, PARITY_BOARD_PATH } from '@platform/constants/parity';
import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MOCK_MEDIA_BOARD_TILES,
  mockMediaBoardLibrary,
} from '@platform/testing/media/board-fixtures';
import {
  MOCK_MEDIA_BASE_PATH,
  mockMediaImageDetails,
  mockMediaListQuery,
} from '@platform/testing/media/fixtures';
import { mockMediaImageUse } from '@platform/testing/media/use-fixtures';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { BYTES_PER_KB } from '@shinefold/config/constants';
import type { ReactNode } from 'react';
import { page } from 'vitest/browser';

import { MediaView } from './media-view';

vi.mock('@platform/server/content/media/record-media-upload-action', () => ({
  recordMediaUploadAction: vi.fn(),
}));
vi.mock('@platform/server/content/media/move-asset-to-trash-action', () => ({
  moveAssetToTrashAction: vi.fn(),
}));
vi.mock(
  '@platform/server/content/media/update-asset-focal-point-action',
  () => ({ updateAssetFocalPointAction: vi.fn() }),
);

const t = makeEnTranslator('contentEditor.media');
const [SELECTED_TILE, OTHER_TILE] = MOCK_MEDIA_BOARD_TILES;
const MOCK_DEVICES = [PREVIEW_DEVICE.DESKTOP, PREVIEW_DEVICE.PHONE];

const gridElements = () => {
  const dropTile = page.getByRole('button', { name: t('dropTitle') });
  const imageTile = page.getByRole('link', { name: OTHER_TILE?.filename });

  return [
    {
      name: 'page-title',
      locator: page.getByRole('heading', { level: 1, name: t('title') }),
    },
    {
      name: 'upload',
      locator: page.getByRole('button', { name: t('upload') }),
    },
    { name: 'drop-tile', locator: dropTile },
    {
      name: 'drop-tile-icon',
      locator: dropTile.getByRole('img', { includeHidden: true }),
    },
    { name: 'drop-tile-title', locator: dropTile.getByText(t('dropTitle')) },
    {
      name: 'drop-tile-limit',
      locator: dropTile.getByText(t('dropLimit', { size: '5 MB' })),
    },
    { name: 'image-tile', locator: imageTile },
    {
      name: 'image-name',
      locator: imageTile.getByText(OTHER_TILE?.filename ?? ''),
    },
  ];
};

const renderMedia = (device: TPreviewDevice, panel?: ReactNode) =>
  renderScreen(
    <MediaView
      library={mockMediaBoardLibrary()}
      listQuery={mockMediaListQuery({
        image: panel ? SELECTED_TILE?.id : undefined,
      })}
      basePath={MOCK_MEDIA_BASE_PATH}
      archivedAt={undefined}
      canUpgrade={true}
      panel={panel}
    />,
    device,
  );

describe(`<${MediaView.name}/> against the Media board`, () => {
  it.each(MOCK_DEVICES)('matches the board at the %s width', async (device) => {
    await renderMedia(device);

    await expectScreenMatchesBoard({
      board: PARITY_BOARD_PATH[PARITY_BOARD.MEDIA],
      device,
      elements: gridElements(),
    });
  });

  it('matches the board with an image open in the panel', async () => {
    await renderMedia(
      PREVIEW_DEVICE.DESKTOP,
      <MediaDetailPanel
        tenantId={MOCK_TENANT_ID}
        image={mockMediaImageDetails({
          id: SELECTED_TILE?.id,
          filename: SELECTED_TILE?.filename,
          sizeBytes: 284 * BYTES_PER_KB,
        })}
        uses={[mockMediaImageUse(), mockMediaImageUse()]}
        isArchived={false}
        gridHref={MOCK_MEDIA_BASE_PATH}
      />,
    );

    await expectScreenMatchesBoard({
      board: PARITY_BOARD_PATH[PARITY_BOARD.MEDIA],
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        ...gridElements(),
        {
          name: 'selected-tile',
          locator: page.getByRole('link', { name: SELECTED_TILE?.filename }),
        },
      ],
    });
  });
});
