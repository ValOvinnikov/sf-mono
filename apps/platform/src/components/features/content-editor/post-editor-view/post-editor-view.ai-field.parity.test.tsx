import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { PostAiAssistProvider } from '@platform/components/features/content-editor/post-ai-assist-provider';
import { Card } from '@platform/components/shared/card';
import { AI_USED_UP_TEST_ID } from '@platform/constants/ai-assistance';
import { AI_FIELD_BOARD_PARITY_NAME as NAME } from '@platform/constants/ai-field-parity';
import { PARITY_BOARD, PARITY_BOARD_PATH } from '@platform/constants/parity';
import { POST_FIELD, SEO_FIELD_NAME } from '@platform/constants/post-editor';
import { POST_PUBLICATION } from '@platform/constants/post-summary';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { mockPostAiAssistSetup } from '@platform/testing/content-editor/post-ai-assist-fixtures';
import {
  mockPostSummaryRead,
  mockPostSummarySetup,
} from '@platform/testing/content-editor/post-summary-fixtures';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { AI_SUGGESTED_FIELDS_FIELD } from '@shinefold/config/content-model/fields';
import type { TContentDocument, TPostSummary } from '@shinefold/config/types';
import { toOutcome } from '@shinefold/utils/to-outcome';
import type { ReactNode } from 'react';
import { page, userEvent } from 'vitest/browser';

import { SeoCard } from './components/seo-card/seo-card';
import { SummaryCard } from './components/summary-card/summary-card';
import { HeadingTextField } from './components/writing-card/components/heading-text-field/heading-text-field';
import { type TPostSummaryControl, usePostSummary } from './use-post-summary';

const CELL = {
  AT_REST: 'at-rest',
  WRITING: 'writing',
  SUGGESTED: 'suggested',
  FAILED: 'failed',
  USED_UP: 'used-up',
  OFF: 'off',
  SEO_CARD: 'seo-card',
  INTRODUCTION: 'introduction',
  SUMMARY: 'summary',
} as const;

const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.AI_FIELD];
const BOARD_CELL_WIDTH_PX = 384;
const META_DESCRIPTION_PATH = [POST_FIELD.SEO, SEO_FIELD_NAME.META_DESCRIPTION];
const MOCK_SUGGESTED_DESCRIPTION =
  'See what each Northwind plan includes, what it costs, and the point at which Free stops being enough.';
const t = makeEnTranslator('postEditor.aiAssist');
const tPost = makeEnTranslator('postEditor');
const SEARCH_AND_SHARING = tPost('searchAndSharing');
const BOARD_WIDE_CELL_WIDTH_PX = {
  SEO_CARD: 633.3,
  INTRODUCTION: 550.7,
  SUMMARY: 550.7,
} as const;
const BELOW_TALLER_FOLD_HEADER = ['top'] as const;
const BELOW_SOCIAL_IMAGE_FIELD = ['top'] as const;
const BESIDE_BUTTON_WITH_BUSY_ROOM = ['top'] as const;
const MOCK_BOARD_ALLOWANCE = { left: 183, total: 200 };
const MOCK_META_TITLE = 'Pricing, explained | Northwind';
const SUGGEST = t('suggestLabel', { field: AI_ASSIST_FIELD.META_DESCRIPTION });

type TCellProps = {
  cell: string;
  width?: number;
  summary?: ReturnType<typeof mockPostSummarySetup>;
  aiAssist?: ReturnType<typeof mockPostAiAssistSetup>;
  children?: (summary: TPostSummaryControl) => ReactNode;
};

const metaDescriptionCard = () => (
  <Card>
    <Card.Body>
      <ContentField path={META_DESCRIPTION_PATH} />
    </Card.Body>
  </Card>
);

const AiCell = ({
  cell,
  width = BOARD_CELL_WIDTH_PX,
  summary = mockPostSummarySetup(),
  aiAssist = mockPostAiAssistSetup(),
  children = metaDescriptionCard,
}: TCellProps) => {
  const control = usePostSummary(summary, MOCK_DOCUMENT_ID);

  return (
    <div data-testid={cell} style={{ width }}>
      <PostAiAssistProvider summary={control} setup={aiAssist}>
        {children(control)}
      </PostAiAssistProvider>
    </div>
  );
};

const MOCK_DOCUMENT_ID = mockPostDocument()._id;

const renderCell = (props: TCellProps, document?: TContentDocument) =>
  renderScreen(
    inContentDocumentForm(<AiCell {...props} />, {
      document: document ?? mockPostDocument(),
    }),
    PREVIEW_DEVICE.DESKTOP,
  );

const anchorOf = (cell: string) => ({
  name: cell,
  locator: page.getByTestId(cell),
});

const answeringWith = (
  answer: ReturnType<TSuggestPostFields> = new Promise(() => {}),
) => {
  const aiAssist = mockPostAiAssistSetup();
  aiAssist.suggest.mockReturnValue(answer);
  return aiAssist;
};

const pressSuggest = async () => {
  const suggest = page.getByRole('button', { name: SUGGEST });
  await userEvent.click(suggest);
  await userEvent.unhover(suggest);
};

describe(`<${PostAiAssistProvider.name}/> against the AiField board`, () => {
  it('matches a field at rest', async () => {
    await renderCell({ cell: CELL.AT_REST });
    const anchor = anchorOf(CELL.AT_REST);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.SUGGEST_BUTTON,
          locator: page.getByRole('button', { name: SUGGEST }),
          anchor,
        },
        {
          name: NAME.FIELD_REST,
          locator: page.getByRole('textbox'),
          anchor,
        },
      ],
    });
  });

  it('matches a field being written', async () => {
    await renderCell({ cell: CELL.WRITING, aiAssist: answeringWith() });
    await pressSuggest();
    const anchor = anchorOf(CELL.WRITING);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.WRITING_BUTTON,
          locator: page.getByRole('button', { name: t('writing') }),
          anchor,
        },
        {
          name: NAME.FIELD_WRITING,
          locator: page.getByRole('textbox'),
          anchor,
        },
      ],
    });
  });

  it('matches a suggested field', async () => {
    await renderCell(
      { cell: CELL.SUGGESTED },
      mockPostDocument({
        [POST_FIELD.SEO]: {
          [SEO_FIELD_NAME.META_DESCRIPTION]: MOCK_SUGGESTED_DESCRIPTION,
        },
        [AI_SUGGESTED_FIELDS_FIELD]: [AI_ASSIST_FIELD.META_DESCRIPTION],
      }),
    );
    const anchor = anchorOf(CELL.SUGGESTED);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.SUGGESTED_BADGE,
          locator: page.getByText(t('suggested')),
          anchor,
        },
        {
          name: NAME.SUGGEST_AGAIN_BUTTON,
          locator: page
            .getByRole('button', {
              name: t('suggestAgainLabel', {
                field: AI_ASSIST_FIELD.META_DESCRIPTION,
              }),
            })
            .first(),
          anchor,
        },
        {
          name: NAME.FIELD_SUGGESTED,
          locator: page.getByRole('textbox'),
          anchor,
        },
        {
          name: NAME.KEEP_BUTTON,
          locator: page.getByRole('button', { name: t('keep') }),
          anchor,
        },
        {
          name: NAME.CLEAR_BUTTON,
          locator: page.getByRole('button', { name: t('clear') }),
          anchor,
        },
      ],
    });
  });

  it('matches a field whose suggestion failed', async () => {
    await renderCell({
      cell: CELL.FAILED,
      aiAssist: answeringWith(
        Promise.resolve(toOutcome(ACTION_OUTCOME.SERVER_ERROR)),
      ),
    });
    await pressSuggest();
    await expect.element(page.getByRole('alert')).toBeVisible();
    const anchor = anchorOf(CELL.FAILED);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.FIELD_FAILED,
          locator: page.getByRole('textbox'),
          anchor,
        },
        {
          name: NAME.FAILED_MESSAGE,
          locator: page.getByRole('alert'),
          anchor,
        },
      ],
    });
  });

  it('matches a field with no assists left', async () => {
    await renderCell({
      cell: CELL.USED_UP,
      summary: mockPostSummarySetup(
        mockPostSummaryRead({
          allowance: { ...MOCK_BOARD_ALLOWANCE, left: 0 },
        }),
      ),
    });
    const anchor = anchorOf(CELL.USED_UP);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.USED_UP_BUTTON,
          locator: page.getByRole('button', { name: SUGGEST }),
          anchor,
        },
        {
          name: NAME.FIELD_USED_UP,
          locator: page.getByRole('textbox'),
          anchor,
        },
        {
          name: NAME.USED_UP_MESSAGE,
          locator: page.getByTestId(AI_USED_UP_TEST_ID),
          anchor,
        },
      ],
    });
  });

  it('matches a field with AI assistance off', async () => {
    await renderCell({
      cell: CELL.OFF,
      summary: mockPostSummarySetup(mockPostSummaryRead({ isAiOff: true })),
    });

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.FIELD_OFF,
          locator: page.getByRole('textbox'),
          anchor: anchorOf(CELL.OFF),
        },
      ],
    });
  });
  it('matches the SEO card with one field to review', async () => {
    await renderCell(
      {
        cell: CELL.SEO_CARD,
        width: BOARD_WIDE_CELL_WIDTH_PX.SEO_CARD,
        summary: mockPostSummarySetup(
          mockPostSummaryRead({ allowance: MOCK_BOARD_ALLOWANCE }),
        ),
        children: () => <SeoCard />,
      },
      mockPostDocument({
        [POST_FIELD.SEO]: {
          [SEO_FIELD_NAME.META_TITLE]: MOCK_META_TITLE,
          [SEO_FIELD_NAME.META_DESCRIPTION]: MOCK_SUGGESTED_DESCRIPTION,
        },
        [AI_SUGGESTED_FIELDS_FIELD]: [AI_ASSIST_FIELD.META_DESCRIPTION],
      }),
    );
    const trigger = page.getByRole('button', { name: SEARCH_AND_SHARING });
    await userEvent.click(trigger);
    await userEvent.unhover(trigger);
    await Promise.all(
      document.getAnimations().map((animation) => animation.finished),
    );
    const anchor = anchorOf(CELL.SEO_CARD);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.SEO_TO_REVIEW,
          locator: page.getByText(t('toReview', { count: 1 })),
          anchor,
          skipped: BELOW_TALLER_FOLD_HEADER,
        },
        {
          name: NAME.SEO_FOOTER_ACTION,
          locator: page.getByRole('button', {
            name: t('fillEmpty', { count: 2 }),
          }),
          anchor,
          skipped: BELOW_SOCIAL_IMAGE_FIELD,
        },
        {
          name: NAME.SEO_FOOTER_COUNT,
          locator: page.getByText(t('count', MOCK_BOARD_ALLOWANCE)),
          anchor,
          skipped: BELOW_SOCIAL_IMAGE_FIELD,
        },
      ],
    });
  });

  it('matches the introduction at rest', async () => {
    await renderCell({
      cell: CELL.INTRODUCTION,
      width: BOARD_WIDE_CELL_WIDTH_PX.INTRODUCTION,
      children: () => (
        <Card>
          <Card.Body>
            <HeadingTextField
              name={POST_FIELD.SUPPORTING_TEXT}
              label={tPost('introduction')}
              placeholder={tPost('introductionPlaceholder')}
            />
          </Card.Body>
        </Card>
      ),
    });
    const anchor = anchorOf(CELL.INTRODUCTION);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.INTRODUCTION_SUGGEST,
          locator: page.getByRole('button', {
            name: t('suggestLabel', { field: AI_ASSIST_FIELD.INTRODUCTION }),
          }),
          anchor,
        },
        {
          name: NAME.INTRODUCTION_FIELD,
          locator: page.getByRole('textbox'),
          anchor,
        },
      ],
    });
  });

  it('matches the Summary card’s shared count', async () => {
    await renderCell({
      cell: CELL.SUMMARY,
      width: BOARD_WIDE_CELL_WIDTH_PX.SUMMARY,
      summary: mockPostSummarySetup(
        mockPostSummaryRead({
          summary: [mockTextBlock()] as TPostSummary,
          isToReview: true,
          publication: POST_PUBLICATION.LIVE,
          allowance: MOCK_BOARD_ALLOWANCE,
        }),
      ),
      children: (summary) => (
        <SummaryCard summary={summary} isArchived={false} />
      ),
    });

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.SUMMARY_COUNT,
          locator: page.getByText(t('count', MOCK_BOARD_ALLOWANCE)),
          anchor: anchorOf(CELL.SUMMARY),
          skipped: BESIDE_BUTTON_WITH_BUSY_ROOM,
        },
      ],
    });
  });
});
