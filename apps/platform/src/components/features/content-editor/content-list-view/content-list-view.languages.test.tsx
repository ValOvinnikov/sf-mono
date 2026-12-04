import {
  DUTCH_QUERY,
  languageSwitcherName,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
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
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { ContentListView } from './content-list-view';

vi.mock('@platform/i18n/navigation');

const NEW_LINK = makeEnTranslator('contentEditor')('sections.links.newAction');

describe(`<${ContentListView.name}/> in a site with more than one language`, () => {
  beforeEach(() => {
    renderInContentLanguage(
      <ContentListView
        target={mockContentListTarget()}
        query={mockContentListQuery()}
        list={mockContentListPage({ rows: [mockContentListEntry()] })}
        trash={mockContentTrashLink()}
      />,
      mockContentLanguageState({ current: LOCALE_ISO_CODES.NL }),
    );
  });

  it('puts the language switcher in the header before New', () => {
    const switcher = screen.getByRole('button', {
      name: languageSwitcherName(LOCALE_ISO_CODES.NL),
    });
    const newAction = screen.getByRole('button', { name: NEW_LINK });

    expect(switcher.compareDocumentPosition(newAction)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('opens a row in the chosen language', () => {
    const rowLink = screen.getByRole('link', { name: MOCK_LINK_TITLE });

    expect(rowLink).toHaveAttribute(
      'href',
      `${mockContentDocumentHref()}?${DUTCH_QUERY}`,
    );
  });
});
