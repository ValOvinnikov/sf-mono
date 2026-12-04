import { MODULE_USAGE } from '@platform/constants/module-list';
import { mockModuleListQuery } from '@platform/testing/content-editor/module-list-fixtures';
import {
  mockModuleListRow,
  mockModuleUses,
  mockUsePages,
} from '@platform/testing/content-editor/module-row-fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_HERO_MODULE_TYPE,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockSharedChangePage } from '@platform/testing/content-editor/shared-change-fixtures';
import { mockUntitledTitle } from '@platform/testing/content-editor/untitled-title';
import { LOCALE_ISO_CODES, MODULE_KIND } from '@shinefold/config/constants';

import { moduleUsage, toModuleListPage } from './module-list-page';

vi.mock('@shinefold/db', () => ({ queries: {} }));

const MOCK_SEARCHED_TITLE = 'Spring offer';
const MOCK_SEVERAL_ROW = mockModuleListRow({
  type: MOCK_HERO_MODULE_TYPE,
  uses: mockModuleUses({ pages: mockUsePages(2) }),
});
const MOCK_ONE_ROW = mockModuleListRow({
  title: MOCK_SEARCHED_TITLE,
  uses: mockModuleUses({ pages: mockUsePages(1) }),
});
const MOCK_UNUSED_ROW = mockModuleListRow({ type: MOCK_CTA_MODULE_TYPE });
const MOCK_ROWS = [MOCK_UNUSED_ROW, MOCK_SEVERAL_ROW, MOCK_ONE_ROW];
const MOCK_SCOPE = {
  locale: LOCALE_ISO_CODES.EN,
  untitledTitle: mockUntitledTitle,
  isMultilingual: false,
};

const listPage = (query = mockModuleListQuery()) =>
  toModuleListPage(MOCK_ROWS, query, MOCK_SCOPE);

describe(moduleUsage, () => {
  it('reads a module placed on two pages as several', () => {
    expect(moduleUsage(mockModuleUses({ pages: mockUsePages(2) }))).toBe(
      MODULE_USAGE.SEVERAL,
    );
  });

  it('reads a module only on a template as one', () => {
    expect(
      moduleUsage(mockModuleUses({ templates: [mockSharedChangePage()] })),
    ).toBe(MODULE_USAGE.ONE);
  });

  it('reads a module on no page as not used', () => {
    expect(moduleUsage(mockModuleUses())).toBe(MODULE_USAGE.NONE);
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
      [MODULE_USAGE.ALL]: 3,
      [MODULE_USAGE.SEVERAL]: 1,
      [MODULE_USAGE.ONE]: 1,
      [MODULE_USAGE.NONE]: 1,
    });
  });

  it('shows only the modules matching the usage filter', () => {
    const { groups } = listPage(
      mockModuleListQuery({ usage: MODULE_USAGE.NONE }),
    );

    expect(groups).toEqual([
      { kind: MODULE_KIND.CONVERSION, rows: [MOCK_UNUSED_ROW] },
    ]);
  });

  it('counts only the searched modules while keeping the section total', () => {
    const page = listPage(mockModuleListQuery({ search: MOCK_SEARCHED_TITLE }));

    expect(page.counts[MODULE_USAGE.ALL]).toBe(1);
    expect(page.counts[MODULE_USAGE.ONE]).toBe(1);
    expect(page.sectionTotal).toBe(MOCK_ROWS.length);
  });
});
