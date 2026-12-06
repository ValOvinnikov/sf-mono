import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { CONTENT_EDITOR_SEARCH_PARAM } from '@platform/constants/content-editor-search-param';
import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import messages from '@platform/i18n/messages/en.json';
import { mockContentLanguageState } from '@platform/testing/content-editor/content-language-fixtures';
import {
  MOCK_ARCHIVED_NOTICE_ID,
  mockLinkDocument,
  mockLocalizedValue,
  MOCK_LINK_LABEL_FIELD,
} from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockSearchParams } from '@platform/testing/search-params';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent from '@testing-library/user-event';

import { LocalizedField } from './localized-field';

vi.mock('@platform/i18n/navigation');

const localizedFaker = createMockFaker(8514);
const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_OTHER_FIELD = localizedFaker.lorem.word();
const MOCK_ENGLISH = localizedFaker.lorem.words(3);
const MOCK_DUTCH = localizedFaker.lorem.words(3);
const LABEL = messages.contentModel.link.fields.label.label;
const tLocalized = makeEnTranslator('contentDocumentForm.localized');
const DUTCH_MISSING_LINK = tLocalized('missingInLinkLabel', {
  language: messages.languageNames.NL,
  field: LABEL,
});

const renderLabel = (
  label: unknown,
  current: TLocaleIsoCode,
  readOnlyNoticeId?: string,
) =>
  renderInContentDocumentForm(<ContentField path={[MOCK_LINK_LABEL_FIELD]} />, {
    document: mockLinkDocument({ [MOCK_LINK_LABEL_FIELD]: label }),
    languageState: mockContentLanguageState({ current }),
    readOnlyNoticeId,
  });

describe(`<${LocalizedField.name}/>`, () => {
  it('shows and edits the chosen language’s value, marked with its language', () => {
    renderLabel(
      mockLocalizedValue({ [EN]: MOCK_ENGLISH, [NL]: MOCK_DUTCH }),
      NL,
    );

    const input = screen.getByRole('textbox', { name: LABEL });

    expect(input).toHaveValue(MOCK_DUTCH);
    expect(input).toHaveAttribute('lang', LOCALE_BCP47_TAGS.NL);
  });

  it('links each language still missing its value to that language’s field', () => {
    renderLabel(mockLocalizedValue({ [EN]: MOCK_ENGLISH }), EN);

    const link = screen.getByRole('link', { name: DUTCH_MISSING_LINK });

    expect(link).toHaveAttribute(
      'href',
      `/?${new URLSearchParams({
        [CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE]: LOCALE_BCP47_TAGS.NL,
        [CONTENT_EDITOR_SEARCH_PARAM.FIELD]: MOCK_LINK_LABEL_FIELD,
      })}`,
    );
  });

  it('drops a field revealed earlier from the link', () => {
    mockSearchParams(
      new URLSearchParams({
        [CONTENT_EDITOR_SEARCH_PARAM.FIELD]: MOCK_OTHER_FIELD,
      }).toString(),
    );
    renderLabel(mockLocalizedValue({ [EN]: MOCK_ENGLISH }), EN);

    const link = screen.getByRole('link', { name: DUTCH_MISSING_LINK });
    const query = new URLSearchParams(link.getAttribute('href')?.split('?')[1]);

    expect(query.getAll(CONTENT_EDITOR_SEARCH_PARAM.FIELD)).toEqual([
      MOCK_LINK_LABEL_FIELD,
    ]);
  });

  it('only switches language from a field that cannot be edited', () => {
    renderLabel(
      mockLocalizedValue({ [EN]: MOCK_ENGLISH }),
      EN,
      MOCK_ARCHIVED_NOTICE_ID,
    );

    const link = screen.getByRole('link', { name: DUTCH_MISSING_LINK });

    expect(link).toHaveAttribute(
      'href',
      `/?${CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE}=${LOCALE_BCP47_TAGS.NL}`,
    );
  });

  describe('in a language without its own value', () => {
    let user: ReturnType<typeof userEvent.setup>;

    beforeEach(() => {
      user = userEvent.setup();
      renderLabel(mockLocalizedValue({ [EN]: MOCK_ENGLISH }), NL);
    });

    it('tells it which default-language text readers see', () => {
      const fallback = screen.getByText(MOCK_ENGLISH);

      expect(fallback).toBeVisible();
      expect(fallback).toHaveAttribute('lang', LOCALE_BCP47_TAGS.EN);
    });

    it('drops the fallback line once the language has its own value', async () => {
      const input = screen.getByRole('textbox', { name: LABEL });

      await user.type(input, MOCK_DUTCH);

      const fallback = screen.queryByText(MOCK_ENGLISH);

      expect(fallback).not.toBeInTheDocument();
    });
  });
});
