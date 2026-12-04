import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import {
  DUTCH_QUERY,
  languageSwitcherName,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import { MOCK_LINK_TITLE } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_NEW_DOCUMENT_ID,
  mockContentDocumentHref,
  mockContentListEntry,
  mockContentListQuery,
  mockContentListTarget,
  mockContentTrashLink,
} from '@platform/testing/content-editor/list-fixtures';
import { mockContentListPage } from '@platform/testing/content-editor/list-page-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { ContentListView } from './content-list-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-content-document-action');

const { EN, NL } = LOCALE_ISO_CODES;
const t = makeEnTranslator('contentList');
const tEditor = makeEnTranslator('contentEditor');
const tLanguage = makeEnTranslator('languageNames');
const NEW_LINK = tEditor('sections.links.newAction');
const DUTCH = tLanguage(NL);
const MOCK_UNTRANSLATED_COUNT = 3;
const UNTRANSLATED_FILTER = t(`status.${CONTENT_LIST_STATUS.UNTRANSLATED}`, {
  count: MOCK_UNTRANSLATED_COUNT,
});
const MOCK_DUTCH_PAGE: Partial<TContentListPage> = {
  translationLanguage: NL,
  counts: {
    ...mockContentListPage().counts,
    [CONTENT_LIST_STATUS.UNTRANSLATED]: MOCK_UNTRANSLATED_COUNT,
  },
};

const renderList = (
  list: Partial<TContentListPage> = MOCK_DUTCH_PAGE,
  target: Partial<TContentListTarget> = {},
) => {
  const page = mockContentListPage(list);

  return renderInContentLanguage(
    <ContentListView
      target={mockContentListTarget(target)}
      query={mockContentListQuery({
        status: page.status,
        language: LOCALE_BCP47_TAGS.NL,
      })}
      list={page}
      trash={mockContentTrashLink()}
    />,
    mockContentLanguageState({ current: NL }),
  );
};

describe(`<${ContentListView.name}/> with a language other than the default chosen`, () => {
  describe('with the list as it is', () => {
    let user: UserEvent;
    let push: Mock;

    beforeEach(() => {
      user = userEvent.setup();
      ({ push } = mockLocaleRouter());
      vi.mocked(createContentDocumentAction).mockResolvedValue({
        outcome: ACTION_OUTCOME.SUCCESS,
        id: MOCK_NEW_DOCUMENT_ID,
      });
      renderList();
    });

    it('puts the language switcher in the header before New', () => {
      const switcher = screen.getByRole('button', {
        name: languageSwitcherName(NL),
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

    it('offers what is not translated into the chosen language, with its count', () => {
      const untranslated = screen.getByRole('button', {
        name: UNTRANSLATED_FILTER,
      });

      expect(untranslated).toBeVisible();
    });

    it('creates a new document in the chosen language and opens it there', async () => {
      const newAction = screen.getByRole('button', { name: NEW_LINK });

      await user.click(newAction);
      const [[, , , options] = []] = vi.mocked(createContentDocumentAction).mock
        .calls;

      expect(options?.language).toBe(LOCALE_BCP47_TAGS.NL);
      expect(push).toHaveBeenCalledExactlyOnceWith(
        `${mockContentDocumentHref(MOCK_NEW_DOCUMENT_ID)}?${DUTCH_QUERY}`,
      );
    });
  });

  it('names each language and marks the ones a shared document is missing', () => {
    renderList({
      ...MOCK_DUTCH_PAGE,
      rows: [
        mockContentListEntry({ languages: [EN, NL], missingLanguages: [NL] }),
      ],
    });
    const english = screen.getByText(tLanguage(EN), { exact: false });
    const dutchMissing = screen.getByText(
      t('languageMissing', { language: DUTCH }),
    );

    expect(english).toBeVisible();
    expect(dutchMissing).toBeVisible();
  });

  it('says everything is translated when nothing is left to translate', () => {
    renderList({
      ...MOCK_DUTCH_PAGE,
      rows: [],
      status: CONTENT_LIST_STATUS.UNTRANSLATED,
      total: 0,
    });
    const empty = screen.getByText(
      tEditor('everythingTranslated', { language: DUTCH }),
    );

    expect(empty).toBeVisible();
  });

  it('says a per-language list has none in the chosen language, keeping New', () => {
    renderList(
      { ...MOCK_DUTCH_PAGE, rows: [], total: 0, sectionTotal: 0 },
      { section: CONTENT_SECTION.POSTS },
    );
    const empty = screen.getByText(
      tEditor('sections.posts.emptyInLanguage', { language: DUTCH }),
    );
    const newPost = screen.getByRole('button', {
      name: tEditor('sections.posts.newAction'),
    });

    expect(empty).toBeVisible();
    expect(newPost).toBeVisible();
  });
});

describe(`<${ContentListView.name}/> in a site with one language`, () => {
  beforeEach(() => {
    renderList({ isMultilingual: false });
  });

  it('shows no Languages column', () => {
    const languagesColumn = screen.queryByRole('columnheader', {
      name: t('columnLanguages'),
    });

    expect(languagesColumn).not.toBeInTheDocument();
  });

  it('offers no not-translated filter', () => {
    const untranslated = screen.queryByRole('button', {
      name: UNTRANSLATED_FILTER,
    });

    expect(untranslated).not.toBeInTheDocument();
  });
});
