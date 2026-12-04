import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { HIDDEN_FIELD_LABEL_TEST_ID } from '@platform/constants/form-field';
import messages from '@platform/i18n/messages/en.json';
import {
  MOCK_ARCHIVED_NOTICE_ID,
  MOCK_LINK_LABEL,
  MOCK_LINK_TITLE,
  MOCK_LINK_URL,
  mockFeatureDocument,
  mockLinkDocument,
  mockLocalizedString,
  mockPersonDocument,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ContentDocumentForm } from './content-document-form';
import { ContentField } from './content-field/content-field';

const { link: linkCopy } = messages.contentModel;
const tImageField = makeEnTranslator('contentEditor.imageField');
const { REQUIRED: REQUIRED_MESSAGE } = messages.contentModel.rules;
const MOCK_TITLE_PATH = ['title'];
const TITLE_NAME = { name: linkCopy.fields.title.label };
const URL_NAME = { name: linkCopy.fields.url.label };

let user: UserEvent;

const clearTitleAndLeave = async () => {
  const titleInput = screen.getByRole('textbox', TITLE_NAME);

  await user.clear(titleInput);
  await user.tab();
};

beforeEach(() => {
  user = userEvent.setup();
});

describe(`<${ContentDocumentForm.name}/>`, () => {
  describe('with a link', () => {
    beforeEach(() => {
      renderInContentDocumentForm(<ContentDocumentForm />, {
        document: mockLinkDocument({ url: mockLocalizedString(MOCK_LINK_URL) }),
      });
    });

    it('titles the card with the type and lists its fields in order', () => {
      const cardTitle = screen.getByRole('heading', {
        level: 2,
        name: linkCopy.title,
      });
      const values = screen
        .getAllByRole('textbox')
        .map((input) => input.getAttribute('value'));

      expect(cardTitle).toBeInTheDocument();
      expect(values).toEqual([MOCK_LINK_TITLE, MOCK_LINK_LABEL]);
    });

    it('names each choice from the catalogue', () => {
      const internalChoice = screen.getByRole('radio', {
        name: linkCopy.fields.linkType.options.INTERNAL,
      });

      expect(internalChoice).toBeChecked();
    });

    it('brings a hidden field back with its value', async () => {
      const hiddenUrlInput = screen.queryByRole('textbox', URL_NAME);
      const externalChoice = screen.getByRole('radio', {
        name: linkCopy.fields.linkType.options.EXTERNAL,
      });

      expect(hiddenUrlInput).not.toBeInTheDocument();

      await user.click(externalChoice);
      const urlInput = screen.getByRole('textbox', URL_NAME);

      expect(urlInput).toHaveValue(MOCK_LINK_URL);
    });

    it('shows a field’s problem only once the field has been left', async () => {
      const earlyProblem = screen.queryByText(REQUIRED_MESSAGE);

      expect(earlyProblem).not.toBeInTheDocument();

      await clearTitleAndLeave();
      const problem = screen.getByText(REQUIRED_MESSAGE);

      expect(problem).toBeInTheDocument();
    });
  });

  describe('with a person', () => {
    beforeEach(() => {
      renderInContentDocumentForm(<ContentDocumentForm />, {
        document: mockPersonDocument(),
      });
    });

    it('offers to choose an image for the person', () => {
      const choose = screen.getByRole('button', {
        name: tImageField('chooseNamed', {
          field: messages.contentModel.person.fields.image.label,
        }),
      });

      expect(choose).toBeVisible();
    });

    it('edits a person’s bio as rich text', () => {
      const bio = screen.getByRole('textbox', {
        name: messages.contentModel.person.fields.bio.label,
      });
      const toolbar = screen.getByRole('toolbar', {
        name: messages.portableTextEditorToolbar.formatting,
      });

      expect(bio).toBeVisible();
      expect(toolbar).toBeVisible();
    });
  });

  it('shows a person’s bio read-only with no toolbar on an archived site', () => {
    renderInContentDocumentForm(<ContentDocumentForm />, {
      document: mockPersonDocument(),
      readOnlyNoticeId: MOCK_ARCHIVED_NOTICE_ID,
    });
    const bio = screen.getByRole('textbox', {
      name: messages.contentModel.person.fields.bio.label,
    });
    const toolbar = screen.queryByRole('toolbar');

    expect(bio).toHaveAttribute(ARIA_ATTRIBUTE.READONLY, String(true));
    expect(toolbar).not.toBeInTheDocument();
  });

  it('shows a nested object’s own problem once one of its fields is left', async () => {
    const { headingBlock } = messages.contentModel.block_feature.fields;
    renderInContentDocumentForm(<ContentDocumentForm />, {
      document: mockFeatureDocument(),
    });
    const supportingText = screen.getByRole('textbox', {
      name: messages.contentModel.moduleHeadingBlock.fields.supportingText
        .label,
    });

    await user.click(supportingText);
    await user.tab();
    const problem = screen.getByText(
      headingBlock.problems.HEADING_BLOCK_REQUIRED,
    );

    expect(problem).toBeInTheDocument();
  });

  describe('with a post', () => {
    const { contentModel } = messages;

    beforeEach(() => {
      renderInContentDocumentForm(<ContentDocumentForm />, {
        document: mockPostDocument(),
      });
    });

    it.each([
      {
        group: contentModel.page_post.fields.headingBlock.label,
        name: contentModel.pageHeadingBlock.fields.heading.label,
      },
      {
        group: contentModel.page_post.fields.postTakeaways.label,
        name: contentModel.postTakeaways.fields.summary.label,
      },
    ])(
      'hides the one label under $group but still names its field by it',
      ({ group, name }) => {
        const section = within(screen.getByRole('region', { name: group }));
        const control = section.getByRole('textbox', { name });
        const hiddenLabel = section.getByTestId(HIDDEN_FIELD_LABEL_TEST_ID);

        expect(control).toBeInTheDocument();
        expect(hiddenLabel).toHaveTextContent(name);
      },
    );

    it('keeps every label in a group of differently labelled fields', () => {
      const section = within(
        screen.getByRole('region', {
          name: contentModel.page_post.fields.seo.label,
        }),
      );
      const hiddenLabel = section.queryByTestId(HIDDEN_FIELD_LABEL_TEST_ID);

      expect(hiddenLabel).not.toBeInTheDocument();
    });

    it('makes a group inside a group a heading one level down', () => {
      const parent = screen.getByRole('heading', {
        level: 3,
        name: contentModel.page_post.fields.seo.label,
      });
      const nested = screen.getByRole('heading', {
        level: 4,
        name: contentModel.seo.fields.openGraph.label,
      });

      expect(parent).toBeInTheDocument();
      expect(nested).toBeInTheDocument();
    });
  });

  it('makes every field read-only on an archived site', () => {
    renderInContentDocumentForm(<ContentDocumentForm />, {
      readOnlyNoticeId: MOCK_ARCHIVED_NOTICE_ID,
    });
    const inputs = screen.getAllByRole('textbox');

    for (const input of inputs) {
      expect(input).toHaveAttribute('readonly');
    }
  });
});

describe(`<${ContentField.name}/>`, () => {
  it.each([
    { placement: 'in the form', ui: <ContentDocumentForm /> },
    { placement: 'on its own', ui: <ContentField path={MOCK_TITLE_PATH} /> },
  ])('labels, describes and checks a field $placement', async ({ ui }) => {
    renderInContentDocumentForm(ui);

    await clearTitleAndLeave();
    const titleInput = screen.getByRole('textbox', TITLE_NAME);

    expect(titleInput).toHaveAccessibleDescription(
      `${linkCopy.fields.title.help} ${REQUIRED_MESSAGE}`,
    );
  });
});
