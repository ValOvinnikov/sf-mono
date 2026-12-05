import {
  MODULE_LIST_FILTER,
  MODULE_USAGE,
} from '@platform/constants/module-list';
import {
  MOCK_MODULE_TITLE,
  mockModuleListQuery,
} from '@platform/testing/content-editor/module-list-fixtures';
import {
  mockModuleListRow,
  mockModuleUses,
  mockUsePages,
} from '@platform/testing/content-editor/module-row-fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_HERO_MODULE_TYPE,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockSharedChangePage } from '@platform/testing/content-editor/shared-change-page-fixtures';
import { mockUntitledTitle } from '@platform/testing/content-editor/untitled-title';
import { LOCALE_ISO_CODES, MODULE_KIND } from '@shinefold/config/constants';

import { moduleUsage, toModuleListPage } from './module-list-page';

vi.mock('@shinefold/db');

const MOCK_SEVERAL_ROW = mockModuleListRow({
  type: MOCK_HERO_MODULE_TYPE,
  uses: mockModuleUses({ pages: mockUsePages(2) }),
});
const MOCK_ONE_ROW = mockModuleListRow({
  title: MOCK_MODULE_TITLE,
  uses: mockModuleUses({ pages: mockUsePages(1) }),
});
const MOCK_UNUSED_ROW = mockModuleListRow({ type: MOCK_CTA_MODULE_TYPE });
const MOCK_ROWS = [MOCK_UNUSED_ROW, MOCK_SEVERAL_ROW, MOCK_ONE_ROW];
const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_MISSING_DUTCH_ROW = mockModuleListRow({
  languages: [EN, NL],
  missingLanguages: [NL],
});
const MOCK_DUTCH_ROWS = [MOCK_UNUSED_ROW, MOCK_MISSING_DUTCH_ROW];
const MOCK_SCOPE = {
  locale: EN,
  untitledTitle: mockUntitledTitle,
  defaultLanguage: EN,
  shownLanguage: EN,
  isMultilingual: false,
};
const MOCK_DUTCH_SCOPE = {
  ...MOCK_SCOPE,
  shownLanguage: NL,
  isMultilingual: true,
};
const MOCK_UNTRANSLATED_QUERY = mockModuleListQuery({
  filter: MODULE_LIST_FILTER.UNTRANSLATED,
});

const listPage = (query = mockModuleListQuery()) =>
  toModuleListPage(MOCK_ROWS, query, MOCK_SCOPE);

describe(moduleUsage, () => {
  it.each([
    ['two pages', { pages: mockUsePages(2) }, MODULE_USAGE.SEVERAL],
    [
      'two templates',
      { templates: [mockSharedChangePage(), mockSharedChangePage()] },
      MODULE_USAGE.SEVERAL,
    ],
    [
      'only a template',
      { templates: [mockSharedChangePage()] },
      MODULE_USAGE.ONE,
    ],
    ['no page', {}, MODULE_USAGE.NONE],
  ])('reads a module on %s', (_place, uses, usage) => {
    expect(moduleUsage(mockModuleUses(uses))).toBe(usage);
  });
});

describe(toModuleListPage, () => {
  it('groups the modules under their kinds in kind order', () => {
    const { groups } = listPage();

    expect(groups).toEqual([
      { kind: MODULE_KIND.HEROES, rows: [MOCK_SEVERAL_ROW] },
      { kind: MODULE_KIND.CONVERSION, rows: [MOCK_UNUSED_ROW, MOCK_ONE_ROW] },
    ]);
  });

  it('counts every usage filter over the whole section', () => {
    expect(listPage().counts).toEqual({
      [MODULE_LIST_FILTER.ALL]: 3,
      [MODULE_LIST_FILTER.SEVERAL]: 1,
      [MODULE_LIST_FILTER.ONE]: 1,
      [MODULE_LIST_FILTER.NONE]: 1,
      [MODULE_LIST_FILTER.UNTRANSLATED]: 0,
    });
  });

  it('shows only the modules matching the usage filter', () => {
    const { groups } = listPage(
      mockModuleListQuery({ filter: MODULE_LIST_FILTER.NONE }),
    );

    expect(groups).toEqual([
      { kind: MODULE_KIND.CONVERSION, rows: [MOCK_UNUSED_ROW] },
    ]);
  });

  it('counts only the searched modules while keeping the section total', () => {
    const page = listPage(mockModuleListQuery({ search: MOCK_MODULE_TITLE }));

    expect(page.counts[MODULE_LIST_FILTER.ALL]).toBe(1);
    expect(page.counts[MODULE_LIST_FILTER.ONE]).toBe(1);
    expect(page.sectionTotal).toBe(MOCK_ROWS.length);
  });

  describe('in a language other than the default', () => {
    it('lists and counts the modules missing values in that language as not translated', () => {
      const page = toModuleListPage(
        MOCK_DUTCH_ROWS,
        MOCK_UNTRANSLATED_QUERY,
        MOCK_DUTCH_SCOPE,
      );

      expect(page.groups).toEqual([
        { kind: MODULE_KIND.CONVERSION, rows: [MOCK_MISSING_DUTCH_ROW] },
      ]);
      expect(page.counts[MODULE_LIST_FILTER.UNTRANSLATED]).toBe(1);
      expect(page.translationLanguage).toBe(NL);
    });

    it('treats a not-translated filter as all on a one-language site', () => {
      const page = toModuleListPage(MOCK_DUTCH_ROWS, MOCK_UNTRANSLATED_QUERY, {
        ...MOCK_DUTCH_SCOPE,
        isMultilingual: false,
      });

      expect(page.filter).toBe(MODULE_LIST_FILTER.ALL);
      expect(page.translationLanguage).toBeUndefined();
    });
  });

  it('treats a not-translated filter as all in the default language', () => {
    const page = toModuleListPage(
      MOCK_DUTCH_ROWS,
      MOCK_UNTRANSLATED_QUERY,
      MOCK_SCOPE,
    );

    expect(page.filter).toBe(MODULE_LIST_FILTER.ALL);
    expect(page.counts[MODULE_LIST_FILTER.UNTRANSLATED]).toBe(0);
  });
});
