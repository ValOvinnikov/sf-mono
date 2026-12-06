import { AI_IMAGE_ALT_CAPTION_TEST_ID } from '@platform/constants/ai-assistance';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { getFieldImagesAction } from '@platform/server/content/media/get-field-images-action';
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
import { customRender, screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubMatchingMediaQuery } from '@platform/testing/match-media';
import { mockMediaTile } from '@platform/testing/media/fixtures';
import { mockFieldImagesResult } from '@platform/testing/media/picker-fixtures';
import { mockBlockObject } from '@platform/testing/portable-text-editor/fixtures';
import { stubEditorGeometry } from '@platform/testing/portable-text-editor/stub-editor-geometry';
import { stubIsContentEditable } from '@platform/testing/portable-text-editor/stub-is-content-editable';
import { IMAGE_ALT_FIELD } from '@platform/utils/image-field-value/image-field-value';
import { toReference } from '@platform/utils/reference-value/reference-value';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  AI_ASSIST_FIELD,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import { ALT_SUGGESTED_FIELD } from '@shinefold/config/content-model/fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { toOutcome } from '@shinefold/utils/to-outcome';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PostEditorView } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');
vi.mock('@platform/server/content/resolve-rich-text-links-action');
vi.mock('@platform/server/content/media/get-field-images-action');

const t = makeEnTranslator('postEditor.aiAssist');
const tInsert = makeEnTranslator('contentEditor.richText.insert');
const imageAltFaker = createMockFaker(8910);
const MOCK_TILE = mockMediaTile();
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

const mockBodyImage = (fields: Record<string, unknown> = {}) =>
  mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE, {
    asset: toReference(MOCK_TILE.id),
    ...fields,
  });

const renderView = customRender(PostEditorView, mockPostEditorViewProps());

const setup = ({
  image = mockBodyImage(),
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
      mockFieldImagesResult({ images: [MOCK_TILE], askedIds: [MOCK_TILE.id] }),
    );
  });

  it('offers Write and Suggest on an image with no alt text', async () => {
    setup();
    const noneYet = await screen.findByText(NONE_YET);
    const write = screen.getByRole('button', WRITE);
    const suggest = screen.getByRole('button', SUGGEST);

    expect(noneYet).toBeVisible();
    expect(write).toBeVisible();
    expect(suggest).toBeVisible();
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

    it('drops the mark and keeps the text on Keep', async () => {
      const keep = caption().getByRole('button', KEEP);
      await user.click(keep);
      const suggested = screen.queryByText(SUGGESTED);
      const alt = screen.getByText(SUGGESTED_ALT);

      expect(suggested).not.toBeInTheDocument();
      expect(alt).toBeVisible();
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
      image: mockBodyImage({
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
    const decorative = await screen.findByText(t('decorativeImage'));
    const noneYet = screen.getByText(NONE_YET);
    const suggested = screen.queryByText(SUGGESTED);

    expect(decorative).toBeVisible();
    expect(noneYet).toBeVisible();
    expect(suggested).not.toBeInTheDocument();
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
    setup({ image: mockBodyImage({ [IMAGE_ALT_FIELD]: MOCK_ALT }) });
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
