import { PostAiAssistProvider } from '@platform/components/features/content-editor/post-ai-assist-provider';
import { SEO_AI_FOOTER_TEST_ID } from '@platform/constants/ai-assistance';
import { AI_PHONE_BOARD_PARITY_NAME as NAME } from '@platform/constants/ai-parity';
import { PARITY_BOARD, PARITY_BOARD_PATH } from '@platform/constants/parity';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { mockPostAiAssistSetup } from '@platform/testing/content-editor/post-ai-assist-fixtures';
import {
  MOCK_BOARD_ALLOWANCE,
  mockSuggestedSeoDocument,
  openFold,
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
import { page } from 'vitest/browser';

import { SeoCard } from './components/seo-card/seo-card';
import { usePostSummary } from './use-post-summary';

const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.AI_PHONE];
const BELOW_VIEW_TABS_AND_META_TITLE = ['top'] as const;
const PHONE_INPUT_LINE_HEIGHT = ['line-height'] as const;
const ROWS_FROM_CONTENT_MODEL = ['height'] as const;
const t = makeEnTranslator('postEditor.aiAssist');
const tPost = makeEnTranslator('postEditor');
const tModel = makeEnTranslator('contentModel');
const MOCK_DOCUMENT = mockSuggestedSeoDocument();

const PhoneSeoCard = () => {
  const aiAssist = mockPostAiAssistSetup();
  aiAssist.suggest.mockReturnValue(new Promise(() => {}));
  const summary = usePostSummary(
    mockPostSummarySetup(
      mockPostSummaryRead({ allowance: MOCK_BOARD_ALLOWANCE }),
    ),
    MOCK_DOCUMENT._id,
  );

  return (
    <PostAiAssistProvider summary={summary} setup={aiAssist}>
      <SeoCard />
    </PostAiAssistProvider>
  );
};

const textbox = (label: string) => page.getByRole('textbox', { name: label });

const button = (name: string) => page.getByRole('button', { name });

describe(`<${SeoCard.name}/> against the AiPhone board`, () => {
  it('matches the suggested, at-rest and writing fields and the count', async () => {
    await renderScreen(
      inContentDocumentForm(<PhoneSeoCard />, { document: MOCK_DOCUMENT }),
      PREVIEW_DEVICE.PHONE,
    );
    await openFold(button(tPost('searchAndSharing')));
    await clickThenUnhover(
      button(t('suggestLabel', { field: AI_ASSIST_FIELD.SOCIAL_DESCRIPTION })),
    );

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.PHONE,
      elements: [
        {
          name: NAME.FIELD_SUGGESTED,
          skipped: [...PHONE_INPUT_LINE_HEIGHT, ...ROWS_FROM_CONTENT_MODEL],
          locator: textbox(
            `${tModel('seo.fields.metaDescription.label')} ${t('suggested')}`,
          ),
        },
        { name: NAME.KEEP_BUTTON, locator: button(t('keep')) },
        { name: NAME.CLEAR_BUTTON, locator: button(t('clear')) },
        {
          name: NAME.SUGGEST_AGAIN,
          locator: button(
            t('suggestAgainLabel', { field: AI_ASSIST_FIELD.META_DESCRIPTION }),
          ),
        },
        {
          name: NAME.FIELD_REST,
          skipped: PHONE_INPUT_LINE_HEIGHT,
          locator: textbox(tModel('openGraph.fields.ogTitle.label')),
        },
        {
          name: NAME.SUGGEST_BUTTON,
          locator: button(
            t('suggestLabel', { field: AI_ASSIST_FIELD.SOCIAL_TITLE }),
          ),
        },
        {
          name: NAME.FIELD_WRITING,
          skipped: [...PHONE_INPUT_LINE_HEIGHT, ...ROWS_FROM_CONTENT_MODEL],
          locator: textbox(tModel('openGraph.fields.ogDescription.label')),
        },
        {
          name: NAME.WRITING_BUTTON,
          locator: button(
            t('suggestLabel', { field: AI_ASSIST_FIELD.SOCIAL_DESCRIPTION }),
          ),
        },
        {
          name: NAME.COUNT,
          locator: page.getByTestId(SEO_AI_FOOTER_TEST_ID),
        },
      ].map((element) => ({
        ...element,
        skipped: [
          ...BELOW_VIEW_TABS_AND_META_TITLE,
          ...(element.skipped ?? []),
        ],
      })),
    });
  });
});
