import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { POST_FIELD, SEO_FIELD_NAME } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockSaveContentDraft } from '@platform/testing/content-editor/action-fixtures';
import { mockContentEditorDocument } from '@platform/testing/content-editor/editor-view-fixtures';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { mockPostAiAssistSetup } from '@platform/testing/content-editor/post-ai-assist-fixtures';
import {
  mockPostEditorActions,
  mockPostEditorViewProps,
} from '@platform/testing/content-editor/post-editor-view-fixtures';
import {
  MOCK_SUMMARY_ALLOWANCE,
  mockPostSummaryRead,
  mockPostSummarySetup,
} from '@platform/testing/content-editor/post-summary-fixtures';
import { mockPublishSetActions } from '@platform/testing/content-editor/publish-set-fixtures';
import { mockReferenceCandidate } from '@platform/testing/content-editor/reference-fixtures';
import {
  customRender,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { toReference } from '@platform/utils/reference-value/reference-value';
import { ACTION_OUTCOME, LOCALE_ISO_CODES } from '@shinefold/config';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { AI_SUGGESTED_FIELDS_FIELD } from '@shinefold/config/content-model/fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import { toOutcome } from '@shinefold/utils/to-outcome';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PostEditorView } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');
vi.mock('@platform/server/content/media/get-field-images-action');

const t = makeEnTranslator('postEditor.aiPublish');
const tAssist = makeEnTranslator('postEditor.aiAssist');
const { publish: PUBLISH } = messages.contentEditor;
const publishFaker = createMockFaker(8911);
const MOCK_INTRODUCTION = publishFaker.lorem.sentence();
const MOCK_META_TITLE = publishFaker.lorem.words(4);
const MOCK_META_DESCRIPTION = publishFaker.lorem.sentence();
const MOCK_SOCIAL_TITLE = publishFaker.lorem.words(3);
const MOCK_SOCIAL_DESCRIPTION = publishFaker.lorem.sentence();
const MOCK_TOPIC = mockReferenceCandidate({ type: 'blog_topic' });
const EMPTY_FIELDS = [
  AI_ASSIST_FIELD.META_DESCRIPTION,
  AI_ASSIST_FIELD.SOCIAL_TITLE,
  AI_ASSIST_FIELD.SOCIAL_DESCRIPTION,
  AI_ASSIST_FIELD.TOPIC,
];
const SUGGESTIONS = {
  [AI_ASSIST_FIELD.META_DESCRIPTION]: MOCK_META_DESCRIPTION,
  [AI_ASSIST_FIELD.SOCIAL_TITLE]: MOCK_SOCIAL_TITLE,
  [AI_ASSIST_FIELD.SOCIAL_DESCRIPTION]: MOCK_SOCIAL_DESCRIPTION,
  [AI_ASSIST_FIELD.TOPIC]: MOCK_TOPIC.id,
};
const FILL_BOX = { name: t('fill', { count: EMPTY_FIELDS.length }) };
const META_DESCRIPTION = {
  name: new RegExp(
    `^${messages.contentModel.seo.fields.metaDescription.label}`,
  ),
};
const SOCIAL_TITLE = {
  name: new RegExp(`^${messages.contentModel.openGraph.fields.ogTitle.label}`),
};
const KEEP_ALL = { name: t('keepAll') };
const KEEP = { name: tAssist('keep') };
const SEARCH_AND_SHARING = { name: messages.postEditor.searchAndSharing };
const REVIEW = { name: t('review') };
const MOCK_TYPED = publishFaker.lorem.word();

const mockPartlyWrittenPost = (overrides: Partial<TContentDocument> = {}) =>
  mockPostDocument({
    [POST_FIELD.HEADING_BLOCK]: {
      [POST_FIELD.SUPPORTING_TEXT]: MOCK_INTRODUCTION,
    },
    [POST_FIELD.SEO]: { [SEO_FIELD_NAME.META_TITLE]: MOCK_META_TITLE },
    ...overrides,
  });

const mockFullyWrittenPost = () =>
  mockPartlyWrittenPost({
    [POST_FIELD.SEO]: {
      [SEO_FIELD_NAME.META_TITLE]: MOCK_META_TITLE,
      [SEO_FIELD_NAME.META_DESCRIPTION]: MOCK_META_DESCRIPTION,
      [SEO_FIELD_NAME.OPEN_GRAPH]: {
        [SEO_FIELD_NAME.OG_TITLE]: MOCK_SOCIAL_TITLE,
        [SEO_FIELD_NAME.OG_DESCRIPTION]: MOCK_SOCIAL_DESCRIPTION,
      },
    },
    [POST_FIELD.TOPIC]: toReference(MOCK_TOPIC.id),
  });

const renderView = customRender(PostEditorView, mockPostEditorViewProps());

type TSetup = {
  isAutomatic?: boolean;
  document?: TContentDocument;
  aiAssist?: ReturnType<typeof mockPostAiAssistSetup>;
};

const setup = ({
  isAutomatic = true,
  document = mockPartlyWrittenPost(),
  aiAssist = mockPostAiAssistSetup(SUGGESTIONS, [MOCK_TOPIC]),
}: TSetup = {}) => {
  const saveDraft = mockSaveContentDraft();
  const publishSet = mockPublishSetActions();
  renderView({
    loaded: mockContentEditorDocument({
      document,
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
    }),
    actions: mockPostEditorActions({ saveDraft, publishSet }),
    post: {
      ...mockPostEditorViewProps().post,
      summary: mockPostSummarySetup(
        mockPostSummaryRead({ isAiAutomatic: isAutomatic }),
      ),
      aiAssist,
    },
  });
  return { aiAssist, saveDraft, publishSet };
};

const pressPublish = async (user: UserEvent) => {
  const [publish] = screen.getAllByRole('button', {
    name: PUBLISH.publishAction,
  });
  await user.click(publish!);
};

const confirmInDialog = async (user: UserEvent) => {
  const dialog = await screen.findByRole('alertdialog');
  const publish = within(dialog).getByRole('button', {
    name: PUBLISH.publishAction,
  });
  await user.click(publish);
};

const lastSavedDocument = (
  saveDraft: ReturnType<typeof mockSaveContentDraft>,
) => saveDraft.mock.lastCall?.[0].document;

describe(`<${PostEditorView.name}/> filling empty fields at Publish`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
  });

  describe('with Automatic and four empty fields', () => {
    let saveDraft: ReturnType<typeof mockSaveContentDraft>;
    let publishSet: ReturnType<typeof mockPublishSetActions>;
    let aiAssist: ReturnType<typeof mockPostAiAssistSetup>;

    beforeEach(async () => {
      ({ saveDraft, publishSet, aiAssist } = setup());
      await pressPublish(user);
    });

    it('lists the four empty fields before publishing anything', async () => {
      const dialog = await screen.findByRole('alertdialog');
      const rows = within(dialog).getAllByRole('listitem');
      const box = within(dialog).getByRole('checkbox', FILL_BOX);

      expect(rows).toHaveLength(EMPTY_FIELDS.length);
      EMPTY_FIELDS.forEach((field, index) =>
        expect(rows[index]).toHaveTextContent(t('fieldName', { field })),
      );
      expect(box).toBeChecked();
      expect(publishSet.publish).not.toHaveBeenCalled();
    });

    it('says how many assists the fill uses', async () => {
      const cost = await screen.findByText(
        t('cost', {
          count: EMPTY_FIELDS.length,
          left: MOCK_SUMMARY_ALLOWANCE.left,
        }),
      );

      expect(cost).toBeVisible();
    });

    describe('confirming', () => {
      beforeEach(async () => {
        await confirmInDialog(user);
        await screen.findByText(PUBLISH.publishedToast);
      });

      it('fills the four fields with one request and publishes them marked', () => {
        expect(aiAssist.suggest).toHaveBeenCalledExactlyOnceWith(
          expect.any(String),
          EMPTY_FIELDS,
        );
        expect(lastSavedDocument(saveDraft)).toEqual(
          expect.objectContaining({
            [POST_FIELD.SEO]: expect.objectContaining({
              [SEO_FIELD_NAME.META_TITLE]: MOCK_META_TITLE,
              [SEO_FIELD_NAME.META_DESCRIPTION]: MOCK_META_DESCRIPTION,
            }),
            [AI_SUGGESTED_FIELDS_FIELD]: expect.arrayContaining(EMPTY_FIELDS),
          }),
        );
        expect(publishSet.publish).toHaveBeenCalledOnce();
      });

      it('never changes a field a person typed', () => {
        expect(lastSavedDocument(saveDraft)).toEqual(
          expect.objectContaining({
            [POST_FIELD.HEADING_BLOCK]: expect.objectContaining({
              [POST_FIELD.SUPPORTING_TEXT]: MOCK_INTRODUCTION,
            }),
          }),
        );
      });

      it('says how many fields were filled once it published', () => {
        const notice = screen.getByText(
          t('filled', { count: EMPTY_FIELDS.length }),
        );

        expect(notice).toBeVisible();
      });

      describe('then Keep all', () => {
        beforeEach(async () => {
          const keepAll = screen.getByRole('button', KEEP_ALL);
          await user.click(keepAll);
        });

        it('removes every mark and the notice', async () => {
          const suggested = screen.queryAllByText(tAssist('suggested'));
          const notice = screen.queryByText(
            t('filled', { count: EMPTY_FIELDS.length }),
          );

          expect(suggested).toHaveLength(0);
          expect(notice).not.toBeInTheDocument();
        });
      });

      describe('then Review', () => {
        let description: HTMLElement;

        beforeEach(async () => {
          const review = screen.getByRole('button', REVIEW);
          await user.click(review);
          description = screen.getByRole('textbox', META_DESCRIPTION);
          await waitFor(() => expect(description).toHaveFocus());
        });

        it('opens the first marked field', () => {
          expect(description).toHaveFocus();
        });

        it('moves to the next marked field after Keep', async () => {
          const [seoCard] = screen.getAllByRole('region', SEARCH_AND_SHARING);
          const [keep] = within(seoCard!).getAllByRole('button', KEEP);

          await user.click(keep!);
          const socialTitle = screen.getByRole('textbox', SOCIAL_TITLE);

          await waitFor(() => expect(socialTitle).toHaveFocus());
        });

        it('leaves focus in a field a person is editing', async () => {
          await user.type(description, MOCK_TYPED);

          expect(description).toHaveFocus();
          expect(description).toHaveValue(
            `${MOCK_META_DESCRIPTION}${MOCK_TYPED}`,
          );
        });
      });
    });

    describe('unticking the box', () => {
      beforeEach(async () => {
        const fillBox = await screen.findByRole('checkbox', FILL_BOX);
        await user.click(fillBox);
        await confirmInDialog(user);
        await screen.findByText(PUBLISH.publishedToast);
      });

      it('publishes with the fields empty and uses no assists', () => {
        expect(aiAssist.suggest).not.toHaveBeenCalled();
        expect(publishSet.publish).toHaveBeenCalledOnce();
        expect(lastSavedDocument(saveDraft)).not.toHaveProperty(
          AI_SUGGESTED_FIELDS_FIELD,
        );
      });
    });
  });

  describe('when filling fails', () => {
    let publishSet: ReturnType<typeof mockPublishSetActions>;

    beforeEach(async () => {
      const aiAssist = mockPostAiAssistSetup();
      aiAssist.suggest.mockResolvedValue(
        toOutcome(ACTION_OUTCOME.SERVER_ERROR),
      );
      ({ publishSet } = setup({ aiAssist }));
      await pressPublish(user);
      await confirmInDialog(user);
      await screen.findByText(PUBLISH.publishedToast);
    });

    it('still publishes the post', () => {
      expect(publishSet.publish).toHaveBeenCalledOnce();
    });

    it('says which fields were not filled', () => {
      const notice = screen.getByText(
        t('unfilled', {
          count: EMPTY_FIELDS.length,
          fields: new Intl.ListFormat(LOCALE_ISO_CODES.EN).format(
            EMPTY_FIELDS.map((field) => t('fieldName', { field })),
          ),
        }),
      );

      expect(notice).toBeVisible();
    });
  });

  it.each([
    {
      case: 'every field is filled',
      options: { document: mockFullyWrittenPost() },
    },
    { case: 'the mode is On request', options: { isAutomatic: false } },
  ])('publishes with no AI dialog when $case', async ({ options }) => {
    const { publishSet, aiAssist } = setup(options);

    await pressPublish(user);
    await screen.findByText(PUBLISH.publishedToast);
    const dialog = screen.queryByRole('alertdialog');

    expect(dialog).not.toBeInTheDocument();
    expect(publishSet.publish).toHaveBeenCalledOnce();
    expect(aiAssist.suggest).not.toHaveBeenCalled();
  });
});
