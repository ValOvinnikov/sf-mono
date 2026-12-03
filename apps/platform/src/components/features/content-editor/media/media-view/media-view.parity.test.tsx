import { MediaDetailPanel } from '@platform/components/features/content-editor/media/media-detail-panel';
import { FOCAL_POINT_IMAGE_TEST_ID } from '@platform/constants/focal-point';
import { PARITY_BOARD, PARITY_BOARD_PATH } from '@platform/constants/parity';
import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MEDIA_BOARD_PARITY_NAME as NAME,
  MOCK_MEDIA_BOARD_TILES,
  MOCK_MEDIA_BOARD_UPLOAD_LIMIT_BYTES,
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
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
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
const tStorage = makeEnTranslator('contentEditor.media.storage');
const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.MEDIA];
const [OPEN_TILE, OTHER_TILE] = MOCK_MEDIA_BOARD_TILES;
const OPEN_FILENAME = OPEN_TILE?.filename ?? '';
const OTHER_FILENAME = OTHER_TILE?.filename ?? '';
const OUTDATED_SHARED_PARTS = [NAME.UPLOAD, NAME.SELECTED_TILE];
const OUTDATED_PHONE_PARTS = [
  NAME.PAGE_TITLE,
  NAME.IMAGE_TILE,
  NAME.IMAGE_NAME,
];

const dropTileElements = () => {
  const dropTile = page.getByRole('button').filter({ hasText: t('dropTitle') });

  return [
    { name: NAME.DROP_TILE, locator: dropTile },
    {
      name: NAME.DROP_TILE_ICON,
      locator: dropTile.getByRole('img', { includeHidden: true }),
    },
    { name: NAME.DROP_TILE_TITLE, locator: dropTile.getByText(t('dropTitle')) },
    {
      name: NAME.DROP_TILE_LIMIT,
      locator: dropTile.getByText(
        t('dropLimit', {
          size: formatByteSize(MOCK_MEDIA_BOARD_UPLOAD_LIMIT_BYTES, 'en'),
        }),
      ),
    },
  ];
};

const desktopElements = () => {
  const imageTile = page.getByRole('link', { name: OTHER_FILENAME });

  return [
    {
      name: NAME.PAGE_TITLE,
      locator: page.getByRole('heading', { level: 1, name: t('title') }),
    },
    {
      name: NAME.STORAGE_METER,
      locator: page.getByRole('meter', { name: tStorage('title') }),
    },
    ...dropTileElements(),
    { name: NAME.IMAGE_TILE, locator: imageTile },
    { name: NAME.IMAGE_NAME, locator: imageTile.getByText(OTHER_FILENAME) },
  ];
};

const renderMedia = (device: TPreviewDevice, panel?: ReactNode) =>
  renderScreen(
    <MediaView
      library={mockMediaBoardLibrary()}
      listQuery={mockMediaListQuery({
        image: panel ? OPEN_TILE?.id : undefined,
      })}
      basePath={MOCK_MEDIA_BASE_PATH}
      archivedAt={undefined}
      canUpgrade={true}
      panel={panel}
    />,
    device,
  );

describe(`<${MediaView.name}/> against the Media board`, () => {
  it('matches the board at the desktop width', async () => {
    await renderMedia(PREVIEW_DEVICE.DESKTOP);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: desktopElements(),
      outdatedOnBoard: OUTDATED_SHARED_PARTS,
    });
  });

  it('matches the board at the phone width where the board stacks', async () => {
    await renderMedia(PREVIEW_DEVICE.PHONE);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.PHONE,
      elements: dropTileElements(),
      outdatedOnBoard: [...OUTDATED_SHARED_PARTS, ...OUTDATED_PHONE_PARTS],
    });
  });

  it('matches the board with an image open in the panel', async () => {
    await renderMedia(
      PREVIEW_DEVICE.DESKTOP,
      <MediaDetailPanel
        tenantId={MOCK_TENANT_ID}
        image={mockMediaImageDetails({
          id: OPEN_TILE?.id,
          filename: OPEN_FILENAME,
          sizeBytes: 284 * BYTES_PER_KB,
        })}
        uses={[mockMediaImageUse(), mockMediaImageUse()]}
        isArchived={false}
        gridHref={MOCK_MEDIA_BASE_PATH}
      />,
    );

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        ...desktopElements(),
        {
          name: NAME.FOCAL_POINT,
          locator: page.getByTestId(FOCAL_POINT_IMAGE_TEST_ID),
        },
      ],
      outdatedOnBoard: OUTDATED_SHARED_PARTS,
    });
  });
});
