import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider';
import {
  AI_PUBLISH_FILL_TEST_ID,
  AI_REVIEW_NOTICE_TEST_ID,
} from '@platform/constants/ai-assistance';
import { AI_PUBLISH_BOARD_PARITY_NAME as NAME } from '@platform/constants/ai-parity';
import { PARITY_BOARD, PARITY_BOARD_PATH } from '@platform/constants/parity';
import { POST_FIELD, SEO_FIELD_NAME } from '@platform/constants/post-editor';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import messages from '@platform/i18n/messages/en.json';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { PostAiAssistCell } from '@platform/testing/content-editor/post-ai-assist-cell';
import {
  MOCK_BOARD_ALLOWANCE,
  MOCK_BOARD_META_TITLE,
} from '@platform/testing/content-editor/post-ai-board-fixtures';
import {
  mockPostSummaryRead,
  mockPostSummarySetup,
} from '@platform/testing/content-editor/post-summary-fixtures';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { clickThenUnhover } from '@platform/testing/parity/click-then-unhover';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { AI_SUGGESTED_FIELDS_FIELD } from '@shinefold/config/content-model/fields';
import type { IWithChildren } from '@shinefold/config/react';
import { page } from 'vitest/browser';

import { AiPublishDialog } from './components/ai-publish-dialog/ai-publish-dialog';
import { AiReviewNotice } from './components/ai-review-notice/ai-review-notice';

const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.AI_PUBLISH];
const BOARD_REVIEW_CELL_WIDTH_PX = 620.2;
const CELL = { PUBLISH_DIALOG: 'publish-dialog', REVIEW: 'review' } as const;
const MOCK_BOARD_POST_TITLE = 'Pricing, explained';
const MOCK_BOARD_INTRODUCTION = 'What each plan includes, and when to move up.';
const MOCK_BOARD_FILLED = [
  AI_ASSIST_FIELD.META_DESCRIPTION,
  AI_ASSIST_FIELD.SOCIAL_TITLE,
  AI_ASSIST_FIELD.SOCIAL_DESCRIPTION,
  AI_ASSIST_FIELD.TOPIC,
];
const SHOW_REVIEW = 'show-review';
const t = makeEnTranslator('postEditor.aiPublish');

const mockBoardPost = () =>
  mockPostDocument({
    [POST_FIELD.TITLE]: MOCK_BOARD_POST_TITLE,
    [POST_FIELD.HEADING_BLOCK]: {
      [POST_FIELD.SUPPORTING_TEXT]: MOCK_BOARD_INTRODUCTION,
    },
    [POST_FIELD.SEO]: { [SEO_FIELD_NAME.META_TITLE]: MOCK_BOARD_META_TITLE },
  });

const mockFilledBoardPost = () =>
  mockPostDocument({
    [POST_FIELD.TITLE]: MOCK_BOARD_POST_TITLE,
    [POST_FIELD.SEO]: {
      [SEO_FIELD_NAME.META_TITLE]: MOCK_BOARD_META_TITLE,
      [SEO_FIELD_NAME.META_DESCRIPTION]: MOCK_BOARD_INTRODUCTION,
      [SEO_FIELD_NAME.OPEN_GRAPH]: {
        [SEO_FIELD_NAME.OG_TITLE]: MOCK_BOARD_POST_TITLE,
        [SEO_FIELD_NAME.OG_DESCRIPTION]: MOCK_BOARD_INTRODUCTION,
      },
    },
    [AI_SUGGESTED_FIELDS_FIELD]: MOCK_BOARD_FILLED,
  });

const AiPublishCell = ({ children }: IWithChildren) => (
  <PostAiAssistCell
    summary={mockPostSummarySetup(
      mockPostSummaryRead({
        isAiAutomatic: true,
        allowance: MOCK_BOARD_ALLOWANCE,
      }),
    )}
  >
    {children}
  </PostAiAssistCell>
);

const ShowReview = () => {
  const { publishReport } = usePostAiAssist();
  const { markPublished } = useContentDocumentForm();

  return (
    <button
      type="button"
      onClick={() => {
        publishReport.hold({
          filled: MOCK_BOARD_FILLED,
          unfilled: [],
        });
        markPublished();
      }}
    >
      {SHOW_REVIEW}
    </button>
  );
};

describe(`<${AiPublishDialog.name}/> against the AiPublish board`, () => {
  it('matches the board’s publish dialog', async () => {
    await renderScreen(
      inContentDocumentForm(
        <AiPublishCell>
          <AiPublishDialog
            isOpen={true}
            actionLabel={messages.contentEditor.publish.publishAction}
            onClose={vi.fn()}
            onPublish={vi.fn()}
          />
        </AiPublishCell>,
        { document: mockBoardPost() },
      ),
      PREVIEW_DEVICE.DESKTOP,
    );
    const anchor = {
      name: CELL.PUBLISH_DIALOG,
      locator: page.getByRole('alertdialog'),
    };

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        { name: NAME.FILL_LIST, locator: page.getByRole('list'), anchor },
        {
          name: NAME.FILL_CHECKBOX,
          locator: page.getByTestId(AI_PUBLISH_FILL_TEST_ID),
          anchor,
        },
        {
          name: NAME.FILL_COST,
          locator: page.getByText(
            t('cost', {
              count: MOCK_BOARD_FILLED.length,
              left: MOCK_BOARD_ALLOWANCE.left,
            }),
          ),
          anchor,
        },
      ],
    });
  });
});

describe(`<${AiReviewNotice.name}/> against the AiPublish board`, () => {
  it('matches the board’s review notice', async () => {
    await renderScreen(
      inContentDocumentForm(
        <AiPublishCell>
          <div
            data-testid={CELL.REVIEW}
            style={{ width: BOARD_REVIEW_CELL_WIDTH_PX }}
          >
            <AiReviewNotice />
          </div>
          <ShowReview />
        </AiPublishCell>,
        { document: mockFilledBoardPost() },
      ),
      PREVIEW_DEVICE.DESKTOP,
    );
    await clickThenUnhover(page.getByRole('button', { name: SHOW_REVIEW }));
    const anchor = {
      name: CELL.REVIEW,
      locator: page.getByTestId(CELL.REVIEW),
    };

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.REVIEW_NOTICE,
          locator: page.getByTestId(AI_REVIEW_NOTICE_TEST_ID),
          anchor,
        },
        {
          name: NAME.REVIEW_BUTTON,
          locator: page.getByRole('button', { name: t('review') }),
          anchor,
        },
        {
          name: NAME.KEEP_ALL_BUTTON,
          locator: page.getByRole('button', { name: t('keepAll') }),
          anchor,
        },
      ],
    });
  });
});
