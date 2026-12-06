import { AI_IMAGE_ALT_CAPTION_TEST_ID } from '@platform/constants/ai-assistance';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { getFieldImagesAction } from '@platform/server/content/media/get-field-images-action';
import { listMediaAction } from '@platform/server/content/media/list-media-action';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import { mockContentEditorDocument } from '@platform/testing/content-editor/editor-view-fixtures';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { mockPostAiAssistSetup } from '@platform/testing/content-editor/post-ai-assist-fixtures';
import {
  mockPostEditorActions,
  mockPostEditorViewProps,
} from '@platform/testing/content-editor/post-editor-view-fixtures';
import {
  mockPostSummaryRead,
  mockPostSummarySetup,
} from '@platform/testing/content-editor/post-summary-fixtures';
import {
  customRender,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubMatchingMediaQuery } from '@platform/testing/match-media';
import { mockMediaTile } from '@platform/testing/media/fixtures';
import { pickMediaTile } from '@platform/testing/media/pick-media-tile';
import {
  mockFieldImagesResult,
  mockPickerListing,
} from '@platform/testing/media/picker-fixtures';
import { mockBodyImage } from '@platform/testing/portable-text-editor/fixtures';
import { stubEditorGeometry } from '@platform/testing/portable-text-editor/stub-editor-geometry';
import { stubIsContentEditable } from '@platform/testing/portable-text-editor/stub-is-content-editable';
import { IMAGE_ALT_FIELD } from '@platform/utils/image-field-value/image-field-value';
import { ACTION_OUTCOME } from '@shinefold/config';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { ALT_SUGGESTED_FIELD } from '@shinefold/config/content-model/fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { toOutcome } from '@shinefold/utils/to-outcome';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PostEditorView } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');
vi.mock('@platform/server/content/resolve-rich-text-links-action');
vi.mock('@platform/server/content/media/get-field-images-action');
vi.mock('@platform/server/content/media/list-media-action');

const t = makeEnTranslator('postEditor.aiAssist');
const tInsert = makeEnTranslator('contentEditor.richText.insert');
const tField = makeEnTranslator('contentEditor.imageField');
const imageAltFaker = createMockFaker(8910);
const MOCK_TILE = mockMediaTile();
const MOCK_OTHER_TILE = mockMediaTile();
const MOCK_ALT = imageAltFaker.lorem.sentence();
const MOCK_TYPED = imageAltFaker.lorem.word();
const SUGGEST = {
  name: t('suggestLabel', { field: AI_ASSIST_FIELD.IMAGE_ALT }),
};
const WRITE = { name: tInsert('kinds.bodyImage.writeAltTextLabel') };
const EDIT = { name: tInsert('kinds.bodyImage.editAltTextLabel') };
const KEEP = { name: t('keep') };
const NONE_YET = tInsert('kinds.bodyImage.noAltTextYet');
const SUGGESTED = t('suggested');
const SUGGESTED_ALT = tInsert('kinds.bodyImage.altText', { alt: MOCK_ALT });
const ALT_TEXT = { name: messages.contentModel.bodyImage.fields.alt.label };
const IMAGE_CARD = { name: new RegExp(tInsert('kinds.bodyImage.name')) };
const REPLACE = {
  name: tField('replaceNamed', {
    field: messages.contentModel.bodyImage.title,
  }),
};
const WRITING = t('writingStatus', { field: AI_ASSIST_FIELD.IMAGE_ALT });
const DECORATIVE = t('decorativeImage');

const awaitedSuggestion = () => {
  const reply =
    Promise.withResolvers<Awaited<ReturnType<TSuggestPostFields>>>();
  const aiAssist = mockPostAiAssistSetup();
  aiAssist.suggest.mockReturnValue(reply.promise);
  const answer = async () => {
    reply.resolve({
      outcome: ACTION_OUTCOME.SUCCESS,
      suggestions: { [AI_ASSIST_FIELD.IMAGE_ALT]: MOCK_ALT },
      terms: [],
    });
    await waitFor(() => {
      const writing = screen.queryByText(WRITING);
      expect(writing).not.toBeInTheDocument();
    });
  };
  return { aiAssist, answer };
};

const renderView = customRender(PostEditorView, mockPostEditorViewProps());

const setup = ({
  image = mockBodyImage(MOCK_TILE.id),
  aiAssist = mockPostAiAssistSetup({ [AI_ASSIST_FIELD.IMAGE_ALT]: MOCK_ALT }),
  summary = mockPostSummarySetup(),
} = {}) => {
  renderView({
    loaded: mockContentEditorDocument({
      document: mockPostDocument({ [POST_FIELD.CONTENT]: [image] }),
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
    }),
    actions: mockPostEditorActions(),
    post: { ...mockPostEditorViewProps().post, summary, aiAssist },
  });
  return { image, aiAssist };
};

const caption = () => within(screen.getByTestId(AI_IMAGE_ALT_CAPTION_TEST_ID));

const suggestAlt = async (user: UserEvent) => {
  const suggest = await screen.findByRole('button', SUGGEST);
  await user.click(suggest);
};

describe(`<${PostEditorView.name}/> AI alt text on an article image`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    stubEditorGeometry();
    stubIsContentEditable();
    stubMatchingMediaQuery(MEDIA_QUERY.MD_UP);
    vi.mocked(getFieldImagesAction).mockResolvedValue(
      mockFieldImagesResult({
        images: [MOCK_TILE, MOCK_OTHER_TILE],
        askedIds: [MOCK_TILE.id],
      }),
    );
    vi.mocked(listMediaAction).mockResolvedValue(
      mockPickerListing([MOCK_TILE, MOCK_OTHER_TILE]),
    );
  });

  describe('on an image with no alt text', () => {
    let noneYet: HTMLElement;
    let write: HTMLElement;

    beforeEach(async () => {
      setup();
      noneYet = await screen.findByText(NONE_YET);
      write = screen.getByRole('button', WRITE);
    });

    it('offers Write and Suggest', () => {
      const suggest = screen.getByRole('button', SUGGEST);

      expect(noneYet).toBeVisible();
      expect(write).toBeVisible();
      expect(suggest).toBeVisible();
    });

    it('opens the image’s form on Write', async () => {
      await user.click(write);
      const altText = await screen.findByRole('textbox', ALT_TEXT);

      expect(altText).toBeVisible();
    });
  });

  describe('after Suggest', () => {
    let aiAssist: ReturnType<typeof mockPostAiAssistSetup>;
    let image: ReturnType<typeof mockBodyImage>;

    beforeEach(async () => {
      ({ aiAssist, image } = setup());
      await suggestAlt(user);
      await screen.findByText(SUGGESTED_ALT);
    });

    it('asks for that image’s alt text alone', () => {
      expect(aiAssist.suggest).toHaveBeenCalledExactlyOnceWith(
        expect.any(String),
        [AI_ASSIST_FIELD.IMAGE_ALT],
        image._key,
      );
    });

    it('marks the suggestion with Keep and Edit, and offers no Suggest', () => {
      const suggested = caption().getByText(SUGGESTED);
      const keep = caption().getByRole('button', KEEP);
      const edit = caption().getByRole('button', EDIT);
      const suggest = caption().queryByRole('button', SUGGEST);

      expect(suggested).toBeVisible();
      expect(keep).toBeVisible();
      expect(edit).toBeVisible();
      expect(suggest).not.toBeInTheDocument();
    });

    it('moves focus to Keep once the suggestion lands', () => {
      const keep = caption().getByRole('button', KEEP);

      expect(keep).toHaveFocus();
    });

    it('announces the suggested alt text', () => {
      const announced = screen.getByText(
        t('imageAltSuggested', { alt: MOCK_ALT }),
      );

      expect(announced).toHaveRole(ARIA_ROLE.STATUS);
    });

    describe('on Keep', () => {
      beforeEach(async () => {
        const keep = caption().getByRole('button', KEEP);
        await user.click(keep);
      });

      it('moves focus to Edit', () => {
        const edit = caption().getByRole('button', EDIT);

        expect(edit).toHaveFocus();
      });

      it('drops the mark and keeps the text', () => {
        const suggested = screen.queryByText(SUGGESTED);
        const alt = screen.getByText(SUGGESTED_ALT);

        expect(suggested).not.toBeInTheDocument();
        expect(alt).toBeVisible();
      });
    });

    it('drops the mark once the alt text is edited', async () => {
      const edit = caption().getByRole('button', EDIT);
      await user.click(edit);
      const altText = screen.getByRole('textbox', ALT_TEXT);
      await user.type(altText, MOCK_TYPED);
      const suggested = screen.queryByText(SUGGESTED);

      expect(suggested).not.toBeInTheDocument();
    });
  });

  it('shows a stored suggestion as marked when the post opens', async () => {
    setup({
      image: mockBodyImage(MOCK_TILE.id, {
        [IMAGE_ALT_FIELD]: MOCK_ALT,
        [ALT_SUGGESTED_FIELD]: true,
      }),
    });
    const suggested = await screen.findByText(SUGGESTED);

    expect(suggested).toBeVisible();
  });

  it('leaves a decorative image empty and says so', async () => {
    setup({
      aiAssist: mockPostAiAssistSetup({ [AI_ASSIST_FIELD.IMAGE_ALT]: null }),
    });
    await suggestAlt(user);
    const [announced, note] = await screen.findAllByText(DECORATIVE);
    const noneYet = screen.getByText(NONE_YET);
    const suggested = screen.queryByText(SUGGESTED);

    expect(announced).toHaveRole(ARIA_ROLE.STATUS);
    expect(note).toBeVisible();
    expect(noneYet).toBeVisible();
    expect(suggested).not.toBeInTheDocument();
  });

  describe('with a suggestion still on its way', () => {
    let answer: () => Promise<void>;

    beforeEach(async () => {
      let aiAssist: ReturnType<typeof mockPostAiAssistSetup>;
      ({ aiAssist, answer } = awaitedSuggestion());
      setup({ aiAssist });
      await suggestAlt(user);
      const write = screen.getByRole('button', WRITE);
      await user.click(write);
    });

    it('keeps what was typed meanwhile', async () => {
      const altText = await screen.findByRole('textbox', ALT_TEXT);
      await user.type(altText, MOCK_TYPED);
      await answer();
      const suggested = screen.queryByText(SUGGESTED);

      expect(altText).toHaveValue(MOCK_TYPED);
      expect(suggested).not.toBeInTheDocument();
    });

    it('drops it once the image is replaced', async () => {
      const replace = await screen.findByRole('button', REPLACE);
      await user.click(replace);
      await pickMediaTile(user, MOCK_OTHER_TILE.filename);
      await answer();
      const noneYet = await screen.findByText(NONE_YET);
      const suggested = screen.queryByText(SUGGESTED);

      expect(noneYet).toBeVisible();
      expect(suggested).not.toBeInTheDocument();
    });
  });

  it('says a failed try failed and keeps Suggest', async () => {
    const aiAssist = mockPostAiAssistSetup();
    aiAssist.suggest.mockResolvedValue(toOutcome(ACTION_OUTCOME.SERVER_ERROR));
    setup({ aiAssist });
    await suggestAlt(user);
    const failed = await screen.findByRole('alert');
    const suggest = screen.getByRole('button', SUGGEST);

    expect(failed).toHaveTextContent(t('failed'));
    expect(suggest).toBeVisible();
  });

  it('offers Edit and no Suggest on an image that has alt text', async () => {
    setup({
      image: mockBodyImage(MOCK_TILE.id, { [IMAGE_ALT_FIELD]: MOCK_ALT }),
    });
    const edit = await screen.findByRole('button', EDIT);
    const suggest = screen.queryByRole('button', SUGGEST);
    const suggested = screen.queryByText(SUGGESTED);

    expect(edit).toBeVisible();
    expect(suggest).not.toBeInTheDocument();
    expect(suggested).not.toBeInTheDocument();
  });

  it('shows the image as it did before AI with the mode Off', async () => {
    setup({
      summary: mockPostSummarySetup(mockPostSummaryRead({ isAiOff: true })),
    });
    await screen.findAllByRole('group', IMAGE_CARD);
    const noneYet = screen.queryByText(NONE_YET);
    const write = screen.queryByRole('button', WRITE);
    const suggest = screen.queryByRole('button', SUGGEST);

    expect(noneYet).not.toBeInTheDocument();
    expect(write).not.toBeInTheDocument();
    expect(suggest).not.toBeInTheDocument();
  });
});
