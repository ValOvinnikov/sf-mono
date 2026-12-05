import { MediaDetailPanel } from '@platform/components/features/content-editor/media/media-detail-panel';
import { FOCAL_POINT_PREVIEWS_TEST_ID } from '@platform/constants/focal-point';
import {
  MEDIA_BOARD_GRID_ANCHOR,
  MEDIA_BOARD_PARITY_NAME as NAME,
  PARITY_BOARD,
  PARITY_BOARD_PATH,
} from '@platform/constants/parity';
import { PARITY_WIDTH_PROPERTIES } from '@platform/constants/parity-properties';
import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MEDIA_BOARD_OUT_OF_DATE,
  MOCK_MEDIA_BOARD_ALT_TEXT,
  MOCK_MEDIA_BOARD_TILES,
  MOCK_MEDIA_BOARD_UPLOAD_LIMIT_BYTES,
  mockMediaBoardLibrary,
} from '@platform/testing/media/board-fixtures';
import {
  MOCK_MEDIA_BASE_PATH,
  mockMediaImageDetails,
  mockMediaListQuery,
} from '@platform/testing/media/fixtures';
import { mockMediaUploadLimits } from '@platform/testing/media/storage';
import { mockMediaImageUse } from '@platform/testing/media/use-fixtures';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { LOCALE_ISO_CODES } from '@shinefold/config';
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
vi.mock('@platform/server/content/media/update-asset-alt-text-action', () => ({
  updateAssetAltTextAction: vi.fn(),
}));

const t = makeEnTranslator('contentEditor.media');
const tAltText = makeEnTranslator('contentEditor.altText');
const tLanguage = makeEnTranslator('languageNames');
const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.MEDIA];
const [OPEN_TILE, OTHER_TILE] = MOCK_MEDIA_BOARD_TILES;
const OPEN_FILENAME = OPEN_TILE?.filename ?? '';
const OTHER_FILENAME = OTHER_TILE?.filename ?? '';
const BELOW_FOCAL_POINT_PROPERTIES = ['top'] as const;
const SELECTED_OUTLINE_PROPERTIES = [
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
] as const;

const gridAnchor = () => ({
  name: MEDIA_BOARD_GRID_ANCHOR,
  locator: page.getByRole('list').filter({ hasText: t('dropTitle') }),
});

const gridElements = () => {
  const anchor = gridAnchor();
  const dropTile = page.getByRole('button').filter({ hasText: t('dropTitle') });
  const imageTile = page.getByRole('link', { name: OTHER_FILENAME });
  const dropLimit = t('dropLimit', {
    size: formatByteSize(
      MOCK_MEDIA_BOARD_UPLOAD_LIMIT_BYTES,
      LOCALE_ISO_CODES.EN,
    ),
  });

  return [
    {
      name: NAME.DROP_TILE,
      locator: dropTile,
      skipped: PARITY_WIDTH_PROPERTIES,
    },
    {
      name: NAME.DROP_TILE_ICON,
      locator: dropTile.getByRole('img', { includeHidden: true }).first(),
    },
    {
      name: NAME.DROP_TILE_TITLE,
      locator: dropTile.getByText(t('dropTitle'), { exact: true }).first(),
    },
    {
      name: NAME.DROP_TILE_LIMIT,
      locator: dropTile.getByText(dropLimit, { exact: true }).first(),
    },
    {
      name: NAME.IMAGE_TILE,
      locator: imageTile,
      skipped: PARITY_WIDTH_PROPERTIES,
    },
    {
      name: NAME.IMAGE_NAME,
      locator: imageTile.getByText(OTHER_FILENAME),
      skipped: PARITY_WIDTH_PROPERTIES,
    },
  ].map((element) => ({ ...element, anchor }));
};

const pageElements = () => [
  {
    name: NAME.PAGE_TITLE,
    locator: page.getByRole('heading', { level: 1, name: t('title') }),
  },
  {
    name: NAME.UPLOAD_BUTTON,
    locator: page.getByRole('button', {
      name: t('upload'),
    }),
    skipped: PARITY_WIDTH_PROPERTIES,
  },
  ...gridElements(),
];

const panelElements = () => [
  {
    name: NAME.SELECTED_TILE,
    locator: page.getByRole('link', { name: OPEN_FILENAME }),
    anchor: gridAnchor(),
    skipped: [...PARITY_WIDTH_PROPERTIES, ...SELECTED_OUTLINE_PROPERTIES],
  },
  {
    name: NAME.CROP_PREVIEWS,
    locator: page.getByTestId(FOCAL_POINT_PREVIEWS_TEST_ID),
    skipped: BELOW_FOCAL_POINT_PROPERTIES,
  },
  {
    name: NAME.ALT_TEXT,
    locator: page.getByRole('textbox', {
      name: tAltText('labelInLanguage', {
        language: tLanguage(LOCALE_ISO_CODES.EN),
      }),
    }),
    skipped: BELOW_FOCAL_POINT_PROPERTIES,
  },
];

const openPanel = () => (
  <MediaDetailPanel
    tenantId={MOCK_TENANT_ID}
    image={mockMediaImageDetails({
      id: OPEN_TILE?.id,
      filename: OPEN_FILENAME,
      sizeBytes: 284 * BYTES_PER_KB,
      altText: { [LOCALE_ISO_CODES.EN]: MOCK_MEDIA_BOARD_ALT_TEXT },
    })}
    uses={[mockMediaImageUse(), mockMediaImageUse()]}
    uploadLimits={mockMediaUploadLimits()}
    isArchived={false}
    gridHref={MOCK_MEDIA_BASE_PATH}
    languages={{
      defaultLanguage: LOCALE_ISO_CODES.EN,
      liveLanguages: [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL],
    }}
  />
);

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
      elements: pageElements(),
      outdatedOnBoard: MEDIA_BOARD_OUT_OF_DATE,
    });
  });

  it('matches the board with an image open in the panel', async () => {
    await renderMedia(PREVIEW_DEVICE.DESKTOP, openPanel());

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [...pageElements(), ...panelElements()],
      outdatedOnBoard: MEDIA_BOARD_OUT_OF_DATE,
    });
  });

  it.each([
    PREVIEW_DEVICE.DESKTOP,
    PREVIEW_DEVICE.TABLET,
    PREVIEW_DEVICE.PHONE,
  ])('keeps the crop previews inside the panel at %s', async (device) => {
    await renderMedia(device, openPanel());
    const panelBox = page
      .getByRole('complementary', { name: t('detailsLabel') })
      .element()
      .getBoundingClientRect();
    const previewBoxes = Array.from(
      page.getByTestId(FOCAL_POINT_PREVIEWS_TEST_ID).element().children,
      (preview) => preview.getBoundingClientRect(),
    );

    for (const preview of previewBoxes) {
      expect(preview.left).toBeGreaterThanOrEqual(panelBox.left);
      expect(preview.right).toBeLessThanOrEqual(panelBox.right);
    }
  });
});
