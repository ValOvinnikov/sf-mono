import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import {
  CONTENT_LIST_SEARCH_PARAM,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import { reorderSectionPagesAction } from '@platform/server/content/reorder-section-pages-action';
import {
  arrangePageTreeActions,
  pickUpRow,
} from '@platform/testing/content-editor/arrange-page-tree-actions';
import {
  DUTCH_QUERY,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import { mockContentTrashLink } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_ADDED_PAGE_TITLE,
  MOCK_PAGE_TREE_PATH,
  MOCK_SECOND_ADDED_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
  mockPageHref,
  mockPageId,
  mockPageTreeRow,
  mockPageTreeViewTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import type { TPageTree } from '@platform/utils/page-tree/page-tree';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import type { Mock } from 'vitest';

import { PageTreeView } from './page-tree-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/reorder-section-pages-action');

const { EN, NL } = LOCALE_ISO_CODES;
const t = makeEnTranslator('pageTree');
const tList = makeEnTranslator('contentList');
const tRows = makeEnTranslator('sortableRows');
const tEditor = makeEnTranslator('contentEditor');
const tLanguage = makeEnTranslator('languageNames');
const tGuide = makeEnTranslator('guide');
const DUTCH_MISSING = tList('languageMissing', { language: tLanguage(NL) });
const MOCK_ALL_COUNT = 4;
const MOCK_UNTRANSLATED_COUNT = 1;
const UNTRANSLATED_FILTER = tList(
  `status.${CONTENT_LIST_STATUS.UNTRANSLATED}`,
  { count: MOCK_UNTRANSLATED_COUNT },
);

const MOCK_SECTION_ID = mockPageId();
const MOCK_DUTCH_SUB_PAGE = mockPageTreeRow({
  title: MOCK_SUB_PAGE_TITLE,
  parentId: MOCK_SECTION_ID,
  language: NL,
  languages: [EN, NL],
});
const MOCK_ENGLISH_SUB_PAGE = mockPageTreeRow({
  title: MOCK_SECOND_ADDED_PAGE_TITLE,
  parentId: MOCK_SECTION_ID,
  languages: [EN, NL],
  missingLanguages: [NL],
});
const MOCK_LAST_DUTCH_SUB_PAGE = mockPageTreeRow({
  parentId: MOCK_SECTION_ID,
  language: NL,
  languages: [EN, NL],
});
const MOCK_SECTION = mockPageTreeRow({
  id: MOCK_SECTION_ID,
  title: MOCK_ADDED_PAGE_TITLE,
  language: NL,
  languages: [EN, NL],
  children: [
    MOCK_DUTCH_SUB_PAGE,
    MOCK_ENGLISH_SUB_PAGE,
    MOCK_LAST_DUTCH_SUB_PAGE,
  ],
});
const MOCK_DUTCH_TREE: TPageTree = {
  site: [],
  added: [MOCK_SECTION],
  legal: [],
};

const renderTree = (props: Partial<ComponentProps<typeof PageTreeView>> = {}) =>
  renderInContentLanguage(
    <PageTreeView
      target={mockPageTreeViewTarget()}
      tree={MOCK_DUTCH_TREE}
      trash={mockContentTrashLink()}
      filter={{
        status: CONTENT_LIST_STATUS.ALL,
        counts: {
          [CONTENT_LIST_STATUS.ALL]: MOCK_ALL_COUNT,
          [CONTENT_LIST_STATUS.UNTRANSLATED]: MOCK_UNTRANSLATED_COUNT,
        },
      }}
      {...props}
    />,
    mockContentLanguageState({ current: NL }),
  );

const button = (name: string) => screen.getByRole('button', { name });

describe(`<${PageTreeView.name}/> with a language other than the default chosen`, () => {
  let user: UserEvent;
  let push: Mock;

  beforeEach(() => {
    user = userEvent.setup();
    ({ push } = mockLocaleRouter());
    arrangePageTreeActions();
  });

  describe('with the whole tree', () => {
    beforeEach(async () => {
      renderTree();
      await user.click(
        button(t('showChildren', { title: MOCK_ADDED_PAGE_TITLE })),
      );
    });

    it('keeps a page with no version in that language and marks it missing', () => {
      const page = screen.getByRole('link', {
        name: MOCK_SECOND_ADDED_PAGE_TITLE,
      });
      const missing = screen.getByText(DUTCH_MISSING);

      expect(page).toHaveAttribute(
        'href',
        `${mockPageHref(MOCK_ENGLISH_SUB_PAGE.id)}?${DUTCH_QUERY}`,
      );
      expect(missing).toBeVisible();
    });

    it('offers no grip and no moves on the untranslated page', () => {
      const grip = screen.queryByRole('button', {
        name: tRows('reorder', { title: MOCK_SECOND_ADDED_PAGE_TITLE }),
      });
      const moveDown = screen.queryByRole('button', {
        name: tRows('moveDown', { title: MOCK_SECOND_ADDED_PAGE_TITLE }),
      });

      expect(grip).not.toBeInTheDocument();
      expect(moveDown).not.toBeInTheDocument();
    });

    it('saves a reorder of the translated pages without the untranslated one', async () => {
      await pickUpRow(user, MOCK_SUB_PAGE_TITLE);
      await user.keyboard(USER_EVENT_KEY.ARROW_DOWN);
      await user.keyboard(USER_EVENT_KEY.ARROW_DOWN);
      await user.keyboard(USER_EVENT_KEY.ENTER);

      expect(reorderSectionPagesAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        {
          parentId: MOCK_SECTION_ID,
          language: NL,
          pageIds: [MOCK_LAST_DUTCH_SUB_PAGE.id, MOCK_DUTCH_SUB_PAGE.id],
        },
      );
    });

    it('narrows to the untranslated pages when Not translated is chosen', async () => {
      await user.click(button(UNTRANSLATED_FILTER));

      expect(push).toHaveBeenCalledExactlyOnceWith(
        `${MOCK_PAGE_TREE_PATH}?${CONTENT_LIST_SEARCH_PARAM.STATUS}=${CONTENT_LIST_STATUS.UNTRANSLATED}&${CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE}=${LOCALE_BCP47_TAGS.NL}`,
      );
    });
  });

  describe('narrowed to the untranslated pages', () => {
    beforeEach(() => {
      renderTree({ target: mockPageTreeViewTarget({ isFiltered: true }) });
    });

    it('offers no reordering', async () => {
      await user.click(
        button(t('showChildren', { title: MOCK_ADDED_PAGE_TITLE })),
      );

      const grip = screen.queryByRole('button', {
        name: tRows('reorder', { title: MOCK_SUB_PAGE_TITLE }),
      });

      expect(grip).not.toBeInTheDocument();
    });

    it('counts the untranslated pages under the tree', () => {
      const count = screen.getByText(
        tGuide('pageCount', { count: MOCK_UNTRANSLATED_COUNT }),
      );

      expect(count).toBeVisible();
    });
  });

  it('says everything is translated when nothing is left to narrow to', () => {
    renderTree({
      target: mockPageTreeViewTarget({ isFiltered: true }),
      tree: { site: [], added: [], legal: [] },
      filter: {
        status: CONTENT_LIST_STATUS.UNTRANSLATED,
        counts: {
          [CONTENT_LIST_STATUS.ALL]: MOCK_ALL_COUNT,
          [CONTENT_LIST_STATUS.UNTRANSLATED]: 0,
        },
      },
    });

    const message = screen.getByText(
      tEditor('everythingTranslated', { language: tLanguage(NL) }),
    );
    const addedGroup = screen.queryByText(t('groups.ADDED'));

    expect(message).toBeVisible();
    expect(addedGroup).not.toBeInTheDocument();
  });

  it('offers no Not translated filter without one to show', () => {
    renderTree({ filter: undefined });

    const untranslated = screen.queryByRole('button', {
      name: UNTRANSLATED_FILTER,
    });

    expect(untranslated).not.toBeInTheDocument();
  });
});
