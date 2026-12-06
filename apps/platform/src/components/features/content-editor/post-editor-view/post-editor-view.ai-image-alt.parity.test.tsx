import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { PostAiAssistProvider } from '@platform/components/features/content-editor/post-ai-assist-provider';
import { AI_IMAGE_ALT_CAPTION_TEST_ID } from '@platform/constants/ai-assistance';
import { AI_PUBLISH_BOARD_PARITY_NAME as NAME } from '@platform/constants/ai-parity';
import { PARITY_BOARD, PARITY_BOARD_PATH } from '@platform/constants/parity';
import { PARITY_POSITION_PROPERTIES } from '@platform/constants/parity-properties';
import { POST_FIELD } from '@platform/constants/post-editor';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { getFieldImagesAction } from '@platform/server/content/media/get-field-images-action';
import { AiBoardCell } from '@platform/testing/content-editor/ai-board-cell';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { mockMediaTile } from '@platform/testing/media/fixtures';
import { mockFieldImagesResult } from '@platform/testing/media/picker-fixtures';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { mockBlockObject } from '@platform/testing/portable-text-editor/fixtures';
import { IMAGE_ALT_FIELD } from '@platform/utils/image-field-value/image-field-value';
import { toReference } from '@platform/utils/reference-value/reference-value';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { ALT_SUGGESTED_FIELD } from '@shinefold/config/content-model/fields';
import { page } from 'vitest/browser';

vi.mock('@platform/server/content/media/get-field-images-action', () => ({
  getFieldImagesAction: vi.fn(),
}));

const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.AI_PUBLISH];
const IMAGE_BLOCK_CELL = 'image-block';
const BOARD_FIGURE_WIDTH_PX = 529.81;
const EDITOR_INSET_PX = 25;
const CELL_WIDTH_PX = BOARD_FIGURE_WIDTH_PX + 2 * EDITOR_INSET_PX;
const BLOCK_CARD_CHROME_THE_BOARD_OMITS = PARITY_POSITION_PROPERTIES;
const INHERITED_FROM_THE_ARTICLE_BODY_THE_BOARD_SETS_NONE_ON_THE_CAPTION = [
  'line-height',
] as const;
const CAPTION_SKIPPED = [
  ...BLOCK_CARD_CHROME_THE_BOARD_OMITS,
  ...INHERITED_FROM_THE_ARTICLE_BODY_THE_BOARD_SETS_NONE_ON_THE_CAPTION,
];
const MOCK_BOARD_TILE = mockMediaTile({ filename: 'plan-comparison.png' });
const MOCK_BOARD_ALT = 'Three plans compared side by side in a table';
const MOCK_DOCUMENT = mockPostDocument({
  [POST_FIELD.CONTENT]: [
    mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE, {
      asset: toReference(MOCK_BOARD_TILE.id),
    }),
    mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE, {
      asset: toReference(MOCK_BOARD_TILE.id),
      [IMAGE_ALT_FIELD]: MOCK_BOARD_ALT,
      [ALT_SUGGESTED_FIELD]: true,
    }),
  ],
});

describe(`<${PostAiAssistProvider.name}/> against the AiPublish board`, () => {
  it('matches the image block’s alt text, empty and suggested', async () => {
    vi.mocked(getFieldImagesAction).mockResolvedValue(
      mockFieldImagesResult({
        images: [MOCK_BOARD_TILE],
        askedIds: [MOCK_BOARD_TILE.id],
      }),
    );
    await renderScreen(
      inContentDocumentForm(
        <AiBoardCell cell={IMAGE_BLOCK_CELL} width={CELL_WIDTH_PX}>
          {() => <ContentField path={[POST_FIELD.CONTENT]} />}
        </AiBoardCell>,
        { document: MOCK_DOCUMENT },
      ),
      PREVIEW_DEVICE.DESKTOP,
    );
    const [empty, suggested] = [0, 1].map((index) =>
      page.getByTestId(AI_IMAGE_ALT_CAPTION_TEST_ID).nth(index),
    );
    await expect.element(suggested!).toBeVisible();
    const anchor = {
      name: IMAGE_BLOCK_CELL,
      locator: page.getByTestId(IMAGE_BLOCK_CELL),
    };

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.IMAGE_ALT_EMPTY,
          locator: empty!,
          anchor,
          skipped: CAPTION_SKIPPED,
        },
        {
          name: NAME.IMAGE_ALT_SUGGESTED,
          locator: suggested!,
          anchor,
          skipped: CAPTION_SKIPPED,
        },
      ],
    });
  });
});
