import { PostAiAssistProvider } from '@platform/components/features/content-editor/post-ai-assist-provider';
import { AI_PHONE_BOARD_PARITY_NAME as NAME } from '@platform/constants/ai-field-parity';
import { PARITY_BOARD, PARITY_BOARD_PATH } from '@platform/constants/parity';
import { POST_FIELD, SEO_FIELD_NAME } from '@platform/constants/post-editor';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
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
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { AI_SUGGESTED_FIELDS_FIELD } from '@shinefold/config/content-model/fields';
import { page, userEvent } from 'vitest/browser';

import { SeoCard } from './components/seo-card/seo-card';
import { usePostSummary } from './use-post-summary';

const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.AI_PHONE];
const MOCK_BOARD_ALLOWANCE = { left: 183, total: 200 };
const MOCK_META_TITLE = 'Pricing, explained | Northwind';
const MOCK_SUGGESTED_DESCRIPTION =
  'See what each Northwind plan includes, what it costs, and the point at which Free stops being enough.';
const BELOW_VIEW_TABS_AND_META_TITLE = ['top'] as const;
const PHONE_INPUT_LINE_HEIGHT = ['line-height'] as const;
const ROWS_FROM_CONTENT_MODEL = ['height'] as const;
const t = makeEnTranslator('postEditor.aiAssist');
const tPost = makeEnTranslator('postEditor');
const tModel = makeEnTranslator('contentModel');
const MOCK_DOCUMENT = mockPostDocument({
  [POST_FIELD.SEO]: {
    [SEO_FIELD_NAME.META_TITLE]: MOCK_META_TITLE,
    [SEO_FIELD_NAME.META_DESCRIPTION]: MOCK_SUGGESTED_DESCRIPTION,
  },
  [AI_SUGGESTED_FIELDS_FIELD]: [AI_ASSIST_FIELD.META_DESCRIPTION],
});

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

const unhoverAfterClick = async (name: string) => {
  await userEvent.click(button(name));
  await userEvent.unhover(button(name));
};

describe(`<${SeoCard.name}/> against the AiPhone board`, () => {
  it('matches the suggested, at-rest and writing fields and the count', async () => {
    await renderScreen(
      inContentDocumentForm(<PhoneSeoCard />, { document: MOCK_DOCUMENT }),
      PREVIEW_DEVICE.PHONE,
    );
    await unhoverAfterClick(tPost('searchAndSharing'));
    await Promise.all(
      document.getAnimations().map((animation) => animation.finished),
    );
    await unhoverAfterClick(
      t('suggestLabel', { field: AI_ASSIST_FIELD.SOCIAL_DESCRIPTION }),
    );
    const count = page.getByText(t('count', MOCK_BOARD_ALLOWANCE));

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
        { name: NAME.WRITING_BUTTON, locator: button(t('writing')) },
        {
          name: NAME.COUNT,
          locator: page.elementLocator(
            count.element().parentElement ?? count.element(),
          ),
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
