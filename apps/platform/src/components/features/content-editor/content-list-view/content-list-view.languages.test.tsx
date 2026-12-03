import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import { mockContentLanguageState } from '@platform/testing/content-editor/content-language-fixtures';
import { MOCK_LINK_TITLE } from '@platform/testing/content-editor/fixtures';
import {
  mockContentDocumentHref,
  mockContentListEntry,
  mockContentListPage,
  mockContentListQuery,
  mockContentListTarget,
  mockContentTrashLink,
} from '@platform/testing/content-editor/list-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';

import { ContentListView } from './content-list-view';

vi.mock('@platform/i18n/navigation');

const { EN, NL, FR } = LOCALE_ISO_CODES;
const tLanguage = makeEnTranslator('contentLanguage');
const tLanguageNames = makeEnTranslator('languageNames');
const MOCK_NEW_LINK = makeEnTranslator('contentEditor')(
  'sections.links.newAction',
);
const ENGLISH_SWITCHER = tLanguage('switcherLabel', {
  language: tLanguageNames(EN),
});

const setup = (state = mockContentLanguageState()) =>
  renderInContentLanguage(
    <ContentListView
      target={mockContentListTarget()}
      query={mockContentListQuery()}
      list={mockContentListPage({ rows: [mockContentListEntry()] })}
      trash={mockContentTrashLink()}
    />,
    state,
  );

describe(`<${ContentListView.name}/> in a site with more than one language`, () => {
  describe('in the default language', () => {
    beforeEach(() => {
      setup();
    });

    it('puts the language switcher in the header before New', () => {
      const switcher = screen.getByRole('button', { name: ENGLISH_SWITCHER });
      const newAction = screen.getByRole('button', { name: MOCK_NEW_LINK });

      expect(switcher.compareDocumentPosition(newAction)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    it('keeps the default language’s rows plain', () => {
      const rowLink = screen.getByRole('link', { name: MOCK_LINK_TITLE });

      expect(rowLink).toHaveAttribute('href', mockContentDocumentHref());
    });
  });

  it('opens a row in the chosen language', () => {
    setup(mockContentLanguageState({ current: NL }));

    const rowLink = screen.getByRole('link', { name: MOCK_LINK_TITLE });

    expect(rowLink).toHaveAttribute(
      'href',
      `${mockContentDocumentHref()}?${CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE}=${LOCALE_BCP47_TAGS.NL}`,
    );
  });

  it('warns while a kept language is chosen', () => {
    setup(
      mockContentLanguageState({
        offered: [EN, NL, FR],
        live: [EN, NL],
        current: FR,
      }),
    );

    const notice = screen.getByRole('note');

    expect(notice).toHaveTextContent(
      tLanguage('keptTitle', { language: tLanguageNames(FR) }),
    );
  });

  it('shows no switcher on a site with one language', () => {
    setup(mockContentLanguageState({ offered: [EN], live: [EN] }));

    const switcher = screen.queryByRole('button', { name: ENGLISH_SWITCHER });

    expect(switcher).not.toBeInTheDocument();
  });
});
