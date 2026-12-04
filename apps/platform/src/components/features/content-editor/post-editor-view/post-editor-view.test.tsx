import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { CONTENT_DRAFT_SAVE_DELAY_MS } from '@platform/constants/content-draft-save';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockSaveContentDraft } from '@platform/testing/content-editor/action-fixtures';
import { ENGLISH_SWITCHER } from '@platform/testing/content-editor/content-language-fixtures';
import {
  mockChangedElsewhere,
  mockContentEditorDocument,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_REVISION,
  MOCK_POST_PREFIX,
  MOCK_POST_ADDRESS,
  MOCK_POST_SLUG,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_POST_PREVIEW_HREF,
  mockPostEditorActions,
  mockPostEditorViewProps,
} from '@platform/testing/content-editor/post-editor-view-fixtures';
import { mockUnsettledPostNewsletterSetup } from '@platform/testing/content-editor/post-newsletter-fixtures';
import { mockContentProblem } from '@platform/testing/content-editor/problem-fixtures';
import { mockPublishSetActions } from '@platform/testing/content-editor/publish-set-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import {
  act,
  customRender,
  screen,
  waitFor as waitForExpect,
  within,
} from '@platform/testing/custom-render';
import { stubLgUpWindow } from '@platform/testing/match-media';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { STARTER_DOCUMENT_ID_PREFIX } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PostEditorView, type TPostEditorViewProps } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');

const COPY = messages.postEditor;
const POST_FIELDS = messages.contentModel.page_post.fields;
const PUBLISH_ACTION = messages.contentEditor.publish.publishAction;
const META_TITLE_LABEL = messages.contentModel.seo.fields.metaTitle.label;
const OPEN_PREVIEW_NAME = `${messages.contentEditor.openPreview} ${messages.externalLink.newTabHint}`;
const postEditorFaker = createMockFaker(8498);
const MOCK_HEADING = postEditorFaker.lorem.words(3);
const MOCK_BODY_WORD_COUNT = 250;
const MOCK_BODY_READING_TIME = '2 min read';
const MOCK_SAMPLE_ID = `${STARTER_DOCUMENT_ID_PREFIX}${postEditorFaker.string.uuid()}`;

const renderView = customRender(PostEditorView, mockPostEditorViewProps());

const setup = (
  document: TContentDocument = mockPostDocument(),
  actions: Partial<TPostEditorViewProps['actions']> = {},
  newsletter = mockUnsettledPostNewsletterSetup(),
) =>
  renderView({
    loaded: mockContentEditorDocument({
      document,
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
    }),
    actions: mockPostEditorActions(actions),
    post: { ...mockPostEditorViewProps().post, newsletter },
  });

const inDocumentOrder = (elements: readonly Element[]) =>
  [...elements].sort((first, second) =>
    first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING
      ? -1
      : 1,
  );

const chooseProblem = async (user: UserEvent, field: string, label: string) => {
  const publishSet = mockPublishSetActions();
  publishSet.publish.mockResolvedValueOnce({
    outcome: ACTION_OUTCOME.INVALID,
    problems: [mockContentProblem([field])],
  });
  setup(mockPostDocument(), { publishSet });
  const [publish] = screen.getAllByRole('button', { name: PUBLISH_ACTION });
  await user.click(publish!);
  const problem = screen.getByRole('button', { name: new RegExp(label) });
  await user.click(problem);
};

describe(`<${PostEditorView.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
  });

  describe('a post', () => {
    beforeEach(() => {
      setup();
    });

    it('heads the page "Edit post" with its status', () => {
      const heading = screen.getByRole('heading', {
        level: 1,
        name: COPY.editPost,
      });
      const status = screen.getByText(messages.contentEditor.status.DRAFT);

      expect(heading).toBeInTheDocument();
      expect(status).toBeInTheDocument();
    });

    it('opens the draft preview in a new tab from the header and the phone publish bar', () => {
      const previews = screen.getAllByRole('link', { name: OPEN_PREVIEW_NAME });

      expect(previews).toHaveLength(2);
      for (const preview of previews) {
        expect(preview).toHaveAttribute('href', MOCK_POST_PREVIEW_HREF);
        expect(preview).toHaveAttribute('target', '_blank');
      }
    });

    it('offers Publish in the header', () => {
      const [publish] = screen.getAllByRole('button', { name: PUBLISH_ACTION });

      expect(publish).toBeInTheDocument();
    });

    it('labels the introduction and invites one', () => {
      const introduction = screen.getByRole('textbox', {
        name: COPY.introduction,
      });

      expect(introduction).toHaveAttribute(
        'placeholder',
        COPY.introductionPlaceholder,
      );
    });

    it('shows no Sample badge', () => {
      const sample = screen.queryByText(messages.contentList.sample);

      expect(sample).not.toBeInTheDocument();
    });

    it.each([COPY.searchAndSharing, COPY.layout])(
      'folds %s until its header is pressed, and again',
      async (title) => {
        const header = screen.getByRole('button', { name: title });

        expect(header).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(false));

        await user.click(header);

        expect(header).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(true));

        await user.click(header);

        expect(header).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(false));
      },
    );

    it.each([
      [
        COPY.publishing,
        [
          POST_FIELDS.publishedAt.label,
          POST_FIELDS.slug.label,
          POST_FIELDS.featured.label,
        ],
      ],
      [
        COPY.organise,
        [
          POST_FIELDS.author.label,
          POST_FIELDS.topic.label,
          POST_FIELDS.tags.label,
          POST_FIELDS.heroImage.label,
        ],
      ],
    ])('places the %s fields in their card', (title, labels) => {
      const card = screen.getByRole('region', { name: title });

      labels.forEach((label) => expect(card).toHaveTextContent(label));
    });

    it('shows Featured as a switch', () => {
      const featured = screen.getByRole('switch', {
        name: POST_FIELDS.featured.label,
      });

      expect(featured).toBeInTheDocument();
    });

    it('splits the columns into Post and Details tabs', async () => {
      const details = screen.getByRole('tab', {
        name: messages.viewTabs.detailsTab,
      });

      await user.click(details);

      const panel = screen.getByRole('tabpanel', {
        name: messages.viewTabs.detailsTab,
      });
      expect(details).toHaveAttribute(ARIA_ATTRIBUTE.SELECTED, String(true));
      expect(panel).toBeInTheDocument();
    });
  });

  it('orders the header as language, Open preview, then Publish', () => {
    renderInContentLanguage(<PostEditorView {...mockPostEditorViewProps()} />);
    const language = screen.getByRole('button', { name: ENGLISH_SWITCHER });
    const [preview] = screen.getAllByRole('link', { name: OPEN_PREVIEW_NAME });
    const [publish] = screen.getAllByRole('button', { name: PUBLISH_ACTION });
    const header = [language, preview!, publish!];

    expect(inDocumentOrder([...header].reverse())).toEqual(header);
  });

  it('asks what to keep when someone else saved first', async () => {
    const publishSet = mockPublishSetActions();
    publishSet.publish.mockResolvedValueOnce(mockChangedElsewhere());
    setup(mockPostDocument(), { publishSet });
    const [publish] = screen.getAllByRole('button', { name: PUBLISH_ACTION });

    await user.click(publish!);

    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent(
      messages.contentEditor.changedElsewhere.description,
    );
  });

  it('reads the post’s send status again once it is published', async () => {
    const newsletter = mockUnsettledPostNewsletterSetup();
    setup(mockPostDocument(), {}, newsletter);
    const [publish] = screen.getAllByRole('button', { name: PUBLISH_ACTION });

    await user.click(publish!);

    await waitForExpect(() => {
      expect(newsletter.readStatus).toHaveBeenCalledTimes(2);
    });
  });

  it('shows the Sample badge on a starter post', () => {
    setup({ ...mockPostDocument(), _id: MOCK_SAMPLE_ID });

    const sample = screen.getByText(messages.contentList.sample);

    expect(sample).toBeInTheDocument();
  });

  it('shows the address and reading time under the page title', () => {
    setup(
      mockPostDocument({
        [POST_FIELD.SLUG]: MOCK_POST_ADDRESS,
        [POST_FIELD.CONTENT]: [
          mockTextBlock({
            text: postEditorFaker.lorem.words(MOCK_BODY_WORD_COUNT),
          }),
        ],
      }),
    );

    const postPanel = screen.getByRole('tabpanel', {
      name: messages.viewTabs.postTab,
    });
    const readingTime = screen.getByText(new RegExp(MOCK_BODY_READING_TIME));
    const cardReadingTime = within(postPanel).queryByText(
      new RegExp(MOCK_BODY_READING_TIME),
    );

    expect(readingTime).toHaveTextContent(
      `${MOCK_POST_PREFIX}${MOCK_POST_SLUG}`,
    );
    expect(readingTime).toBeVisible();
    expect(cardReadingTime).not.toBeInTheDocument();
  });

  it('still names the body by its label', () => {
    setup();

    const body = screen.getByRole('textbox', {
      name: POST_FIELDS.content.label,
    });

    expect(body).toBeVisible();
  });

  describe('typing the title', () => {
    let saveDraft: ReturnType<typeof mockSaveContentDraft>;

    beforeEach(async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      saveDraft = mockSaveContentDraft();
      setup(
        { ...mockPostDocument(), [POST_FIELD.TITLE]: undefined },
        { saveDraft },
      );

      const title = screen.getByRole('textbox', { name: COPY.titleLabel });
      await user.type(title, MOCK_HEADING);
      await act(() => vi.advanceTimersByTimeAsync(CONTENT_DRAFT_SAVE_DELAY_MS));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('saves it as the heading readers see and the title the list shows', () => {
      expect(saveDraft).toHaveBeenLastCalledWith({
        document: expect.objectContaining({
          [POST_FIELD.TITLE]: MOCK_HEADING,
          [POST_FIELD.HEADING_BLOCK]: expect.objectContaining({
            [POST_FIELD.HEADING]: MOCK_HEADING,
          }),
        }),
        revision: MOCK_CONTENT_REVISION,
      });
    });
  });

  describe('choosing the Topic problem', () => {
    beforeEach(async () => {
      await chooseProblem(user, POST_FIELD.TOPIC, POST_FIELDS.topic.label);
    });

    it('switches to Details and puts the cursor in Topic', async () => {
      const details = screen.getByRole('tab', {
        name: messages.viewTabs.detailsTab,
      });
      const topic = screen.getByRole('combobox', {
        name: POST_FIELDS.topic.label,
      });

      expect(details).toHaveAttribute(ARIA_ATTRIBUTE.SELECTED, String(true));
      await waitForExpect(() => expect(topic).toHaveFocus());
    });
  });

  describe('choosing the Topic problem on a wide screen', () => {
    const scrollIntoView = () => vi.mocked(Element.prototype.scrollIntoView);

    beforeEach(async () => {
      stubLgUpWindow();
      vi.spyOn(Element.prototype, 'scrollIntoView');
      await chooseProblem(user, POST_FIELD.TOPIC, POST_FIELDS.topic.label);
    });

    it('scrolls the details column to Topic and puts the cursor in it', async () => {
      const details = screen.getByRole('region', {
        name: messages.viewTabs.detailsTab,
      });
      const topic = within(details).getByRole('combobox', {
        name: POST_FIELDS.topic.label,
      });

      await waitForExpect(() => expect(topic).toHaveFocus());
      expect(scrollIntoView().mock.contexts.at(-1)).toContainElement(topic);
    });
  });

  describe('choosing the problem of a post with no SEO and social sharing yet', () => {
    beforeEach(async () => {
      await chooseProblem(user, POST_FIELD.SEO, META_TITLE_LABEL);
    });

    it('opens the folded card, marks Meta title and puts the cursor in it', async () => {
      const header = screen.getByRole('button', {
        name: COPY.searchAndSharing,
      });
      const metaTitle = screen.getByRole('textbox', { name: META_TITLE_LABEL });

      expect(header).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(true));
      expect(metaTitle).toHaveAttribute(ARIA_ATTRIBUTE.INVALID, String(true));
      await waitForExpect(() => expect(metaTitle).toHaveFocus());
    });
  });

  describe('choosing the missing heading problem', () => {
    beforeEach(async () => {
      await chooseProblem(
        user,
        POST_FIELD.HEADING_BLOCK,
        POST_FIELDS.headingBlock.label,
      );
    });

    it('marks the title and puts the cursor in it', async () => {
      const title = screen.getByRole('textbox', { name: COPY.titleLabel });

      expect(title).toHaveAttribute(ARIA_ATTRIBUTE.INVALID, String(true));
      await waitForExpect(() => expect(title).toHaveFocus());
    });
  });
});
