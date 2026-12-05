import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SAVE_STATUS_TEST_ID,
} from '@platform/constants/content-editor';
import { CONTENT_EDITOR_SEARCH_PARAM } from '@platform/constants/content-editor-search-param';
import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import messages from '@platform/i18n/messages/en.json';
import { mockPublishContent } from '@platform/testing/content-editor/action-fixtures';
import {
  ENGLISH_SWITCHER,
  keptLanguageTitle,
  MOCK_KEPT_FRENCH,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import {
  mockContentEditorDocument,
  mockContentEditorViewProps,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  mockLinkDocument,
  mockLocalizedValue,
  MOCK_LINK_LABEL_FIELD,
} from '@platform/testing/content-editor/fixtures';
import { mockContentProblem } from '@platform/testing/content-editor/problem-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';
import { LOCALIZED_ENTRY_VALUE_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent from '@testing-library/user-event';

import { ContentEditorView } from './content-editor-view';

vi.mock('@platform/i18n/navigation');

const PUBLISH = messages.contentEditor.publish.publishAction;
const { EN, NL } = LOCALE_ISO_CODES;
const languagesFaker = createMockFaker(8514);
const tPublish = makeEnTranslator('contentEditor.publish');
const DUTCH_LABEL_PROBLEM_LINK = tPublish('problemLink', {
  card: messages.contentModel.link.title,
  field: tPublish('fieldInLanguage', {
    field: messages.contentModel.link.fields.label.label,
    language: messages.languageNames.NL,
  }),
});

const setup = (state = mockContentLanguageState()) =>
  renderInContentLanguage(
    <ContentEditorView {...mockContentEditorViewProps()} />,
    state,
  );

describe(`<${ContentEditorView.name}/> in a site with more than one language`, () => {
  it('puts the language switcher after the save status and before the publish action', () => {
    setup();

    const saveStatus = screen.getByTestId(CONTENT_SAVE_STATUS_TEST_ID);
    const switcher = screen.getByRole('button', { name: ENGLISH_SWITCHER });
    const [publish] = screen.getAllByRole('button', {
      name: PUBLISH,
    });

    expect(saveStatus.compareDocumentPosition(switcher)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(switcher.compareDocumentPosition(publish!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('warns above the form while a kept language is chosen', () => {
    setup(mockContentLanguageState(MOCK_KEPT_FRENCH));

    const notice = screen.getByText(keptLanguageTitle(LOCALE_ISO_CODES.FR));

    expect(notice).toBeVisible();
  });

  describe('with a per-language field', () => {
    let user: ReturnType<typeof userEvent.setup>;

    beforeEach(() => {
      user = userEvent.setup();
    });

    it('names a problem’s language and switches to it before revealing it', async () => {
      const router = mockLocaleRouter();
      const publishContent = mockPublishContent();
      publishContent.mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.INVALID,
        problems: [
          mockContentProblem([
            MOCK_LINK_LABEL_FIELD,
            { _key: NL },
            LOCALIZED_ENTRY_VALUE_FIELD,
          ]),
        ],
      });
      const props = mockContentEditorViewProps();
      renderInContentLanguage(
        <ContentEditorView
          {...props}
          loaded={mockContentEditorDocument({
            status: CONTENT_DOCUMENT_STATUS.DRAFT,
            document: mockLinkDocument({
              [MOCK_LINK_LABEL_FIELD]: mockLocalizedValue({
                [EN]: languagesFaker.lorem.words(3),
                [NL]: languagesFaker.lorem.words(3),
              }),
            }),
          })}
          actions={{ ...props.actions, publishContent }}
          setup={{
            ...props.setup,
            context: { ...props.setup.context, liveLanguages: [EN, NL] },
          }}
        />,
        mockContentLanguageState(),
      );

      const [publish] = screen.getAllByRole('button', { name: PUBLISH });
      await user.click(publish!);
      const problemLink = await screen.findByRole('button', {
        name: DUTCH_LABEL_PROBLEM_LINK,
      });
      await user.click(problemLink);

      expect(router.replace).toHaveBeenCalledExactlyOnceWith(
        `/?${new URLSearchParams({
          [CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE]: LOCALE_BCP47_TAGS.NL,
          [CONTENT_EDITOR_SEARCH_PARAM.FIELD]: `${MOCK_LINK_LABEL_FIELD}.[${NL}].${LOCALIZED_ENTRY_VALUE_FIELD}`,
        })}`,
      );
    });

    it('describes each other language by how many fields it has not translated', async () => {
      renderInContentLanguage(
        <ContentEditorView
          {...mockContentEditorViewProps()}
          loaded={mockContentEditorDocument({
            document: mockLinkDocument({
              [MOCK_LINK_LABEL_FIELD]: mockLocalizedValue({
                [EN]: languagesFaker.lorem.words(3),
              }),
            }),
          })}
        />,
        mockContentLanguageState(),
      );

      const switcher = screen.getByRole('button', { name: ENGLISH_SWITCHER });
      await user.click(switcher);
      const dutch = await screen.findByRole('menuitemradio', {
        name: messages.languageNames.NL,
      });

      expect(dutch).toHaveAccessibleDescription(
        makeEnTranslator('contentLanguage')('fieldsNotTranslated', {
          count: 1,
        }),
      );
    });
  });
});
