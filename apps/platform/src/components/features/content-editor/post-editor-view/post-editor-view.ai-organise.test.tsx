import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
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
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import {
  act,
  customRender,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { toReference } from '@platform/utils/reference-value/reference-value';
import { LOCALE_ISO_CODES } from '@shinefold/config';
import { AI_ASSIST_FIELD, POST_TAGS_MAX } from '@shinefold/config/constants';
import { AI_SUGGESTED_FIELDS_FIELD } from '@shinefold/config/content-model/fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PostEditorView } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');

const t = makeEnTranslator('postEditor.aiAssist');
const tReference = makeEnTranslator('contentDocumentForm.reference');
const organiseFaker = createMockFaker(8909);
const MOCK_TOPIC = mockReferenceCandidate({
  type: 'blog_topic',
  title: organiseFaker.lorem.word(),
});
const [MOCK_TAG, MOCK_OTHER_TAG] = [0, 1].map(() =>
  mockReferenceCandidate({
    type: 'blog_tag',
    title: organiseFaker.lorem.words(2),
  }),
) as [
  ReturnType<typeof mockReferenceCandidate>,
  ReturnType<typeof mockReferenceCandidate>,
];
const SUGGEST_TAGS = {
  name: t('suggestLabel', { field: AI_ASSIST_FIELD.TAGS }),
};
const TOPIC = {
  name: new RegExp(`^${messages.contentModel.blog_topic.title}`),
};
const TAGS = {
  name: new RegExp(`^${messages.contentModel.page_post.fields.tags.label}`),
};
const SUGGESTED_TAGS = { name: t('suggestedTags') };
const KEEP = { name: t('keep') };
const CLEAR = { name: t('clear') };
const SUGGESTED = t('suggested');

const mockTaggedPost = (count: number) =>
  mockPostDocument({
    [POST_FIELD.TAGS]: Array.from({ length: count }, () => ({
      ...toReference(organiseFaker.string.uuid()),
      _key: organiseFaker.string.uuid(),
    })),
  });

const renderView = customRender(PostEditorView, mockPostEditorViewProps());

const setup = ({
  aiAssist = mockPostAiAssistSetup(
    {
      [AI_ASSIST_FIELD.TOPIC]: MOCK_TOPIC.id,
      [AI_ASSIST_FIELD.TAGS]: [MOCK_TAG.id, MOCK_OTHER_TAG.id],
    },
    [MOCK_TOPIC, MOCK_TAG, MOCK_OTHER_TAG],
  ),
  summary = mockPostSummarySetup(),
  document = mockPostDocument(),
}: {
  aiAssist?: ReturnType<typeof mockPostAiAssistSetup>;
  summary?: ReturnType<typeof mockPostSummarySetup>;
  document?: TContentDocument;
} = {}) => {
  const props = mockPostEditorViewProps();
  renderView({
    setup: {
      ...props.setup,
      references: mockContentReferences({ [MOCK_TOPIC.id]: MOCK_TOPIC }),
    },
    loaded: mockContentEditorDocument({
      document,
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
    }),
    actions: mockPostEditorActions(),
    post: { ...props.post, summary, aiAssist },
  });
  return { aiAssist };
};

const suggestTags = async (user: UserEvent) => {
  const [suggest] = screen.getAllByRole('button', SUGGEST_TAGS);
  await user.click(suggest!);
};

const removeTagButton = (title: string) =>
  screen.queryByRole('button', { name: tReference('remove', { title }) });

const addTagChip = (title: string) =>
  within(screen.getByRole('group', SUGGESTED_TAGS)).getByRole('button', {
    name: t('addSuggestedTag', { title }),
  });

describe(`<${PostEditorView.name}/> AI topic and tags`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
  });

  describe('a post with no topic, after Suggest', () => {
    let aiAssist: ReturnType<typeof mockPostAiAssistSetup>;

    beforeEach(async () => {
      ({ aiAssist } = setup());
      await suggestTags(user);
      await screen.findByRole('group', SUGGESTED_TAGS);
    });

    it('asks for the tags and the topic in one request', () => {
      expect(aiAssist.suggest).toHaveBeenCalledExactlyOnceWith(
        LOCALE_ISO_CODES.EN,
        [AI_ASSIST_FIELD.TAGS, AI_ASSIST_FIELD.TOPIC],
      );
    });

    it('shows each suggested tag as a chip without adding it', () => {
      const chip = addTagChip(MOCK_TAG.title!);
      const otherChip = addTagChip(MOCK_OTHER_TAG.title!);
      const remove = removeTagButton(MOCK_TAG.title!);

      expect(chip).toBeVisible();
      expect(otherChip).toBeVisible();
      expect(remove).not.toBeInTheDocument();
    });

    it('adds only the tag whose chip was pressed', async () => {
      await user.click(addTagChip(MOCK_TAG.title!));
      const remove = removeTagButton(MOCK_TAG.title!);
      const otherRemove = removeTagButton(MOCK_OTHER_TAG.title!);
      const otherChip = addTagChip(MOCK_OTHER_TAG.title!);

      expect(remove).toBeVisible();
      expect(otherRemove).not.toBeInTheDocument();
      expect(otherChip).toBeVisible();
    });

    describe('after a chip is pressed by keyboard', () => {
      beforeEach(async () => {
        act(() => addTagChip(MOCK_TAG.title!).focus());
        await user.keyboard('{Enter}');
      });

      it('moves focus to the next chip', () => {
        const otherChip = addTagChip(MOCK_OTHER_TAG.title!);

        expect(otherChip).toHaveFocus();
      });

      it('moves focus to the Tags entry once the last chip is pressed', async () => {
        await user.keyboard('{Enter}');
        const tags = screen.getByRole('combobox', TAGS);

        expect(tags).toHaveFocus();
      });
    });

    it('fills the topic with the suggested one, marked to keep or clear', async () => {
      const topic = screen.getByRole('combobox', TOPIC);
      const badge = screen.getByText(SUGGESTED);
      const keep = screen.getByRole('button', KEEP);

      await waitFor(() => expect(topic).toHaveValue(MOCK_TOPIC.title));
      expect(badge).toBeVisible();
      expect(keep).toBeVisible();
    });
  });

  it('asks for the tags and the topic with one assist left', async () => {
    const { aiAssist } = setup({
      summary: mockPostSummarySetup(
        mockPostSummaryRead({
          allowance: { ...MOCK_SUMMARY_ALLOWANCE, left: 1 },
        }),
      ),
    });

    await suggestTags(user);

    expect(aiAssist.suggest).toHaveBeenCalledExactlyOnceWith(
      LOCALE_ISO_CODES.EN,
      [AI_ASSIST_FIELD.TAGS, AI_ASSIST_FIELD.TOPIC],
    );
  });

  it('asks only for tags when a person already chose the topic', async () => {
    const { aiAssist } = setup({
      document: mockPostDocument({
        [POST_FIELD.TOPIC]: toReference(MOCK_TOPIC.id),
      }),
    });

    await suggestTags(user);

    expect(aiAssist.suggest).toHaveBeenCalledExactlyOnceWith(
      LOCALE_ISO_CODES.EN,
      [AI_ASSIST_FIELD.TAGS],
    );
  });

  it('offers no chips once the post holds the most tags it can', async () => {
    setup({ document: mockTaggedPost(POST_TAGS_MAX) });

    await suggestTags(user);
    const topic = screen.getByRole('combobox', TOPIC);
    await waitFor(() => expect(topic).toHaveValue(MOCK_TOPIC.title));
    const chips = screen.queryByRole('group', SUGGESTED_TAGS);

    expect(chips).not.toBeInTheDocument();
  });

  it('moves focus to the Tags entry when a chip fills the last tag place', async () => {
    setup({ document: mockTaggedPost(POST_TAGS_MAX - 1) });
    await suggestTags(user);
    await screen.findByRole('group', SUGGESTED_TAGS);

    act(() => addTagChip(MOCK_TAG.title!).focus());
    await user.keyboard('{Enter}');
    const tags = screen.getByRole('combobox', TAGS);

    expect(tags).toHaveFocus();
  });

  it('says so and adds nothing when no existing tag fits', async () => {
    setup({
      aiAssist: mockPostAiAssistSetup({ [AI_ASSIST_FIELD.TAGS]: [] }),
    });

    await suggestTags(user);
    const noneFit = await screen.findByText(t('noTagFits'));
    const chips = screen.queryByRole('group', SUGGESTED_TAGS);

    expect(noneFit).toBeVisible();
    expect(chips).not.toBeInTheDocument();
  });

  it('empties a suggested topic on Clear', async () => {
    setup({
      document: mockPostDocument({
        [POST_FIELD.TOPIC]: toReference(MOCK_TOPIC.id),
        [AI_SUGGESTED_FIELDS_FIELD]: [AI_ASSIST_FIELD.TOPIC],
      }),
    });

    const topic = screen.getByRole('combobox', TOPIC);
    const clear = screen.getByRole('button', CLEAR);
    expect(topic).toHaveValue(MOCK_TOPIC.title);

    await user.click(clear);
    const badge = screen.queryByText(SUGGESTED);

    expect(topic).toHaveValue('');
    expect(badge).not.toBeInTheDocument();
  });

  it('offers no tag suggestion with AI assistance off', () => {
    setup({
      summary: mockPostSummarySetup(mockPostSummaryRead({ isAiOff: true })),
    });
    const suggest = screen.queryByRole('button', SUGGEST_TAGS);

    expect(suggest).not.toBeInTheDocument();
  });
});
