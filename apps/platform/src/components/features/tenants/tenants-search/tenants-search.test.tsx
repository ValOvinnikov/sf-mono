import { screen, type RenderResult } from '@platform/testing/custom-render';
import { customRenderInDataTableShell } from '@platform/testing/data-table-shell/render-in-data-table-shell';
import {
  CLEAR_SEARCH_LABEL,
  waitOutSearchDebounce,
} from '@platform/testing/list-search/fixtures';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import {
  mockTenantsListQuery,
  MOCK_TENANT_SLUG,
} from '@platform/testing/tenants/fixtures';
import { SORT_DIRECTION, TENANT_SORT_COLUMN } from '@shinefold/config';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { TenantsSearch } from './tenants-search';

vi.mock('@platform/i18n/navigation');

const MOCK_SEARCH_LABEL = 'Search tenants';

const setup = customRenderInDataTableShell(TenantsSearch, {
  listQuery: mockTenantsListQuery(),
});

describe(`<${TenantsSearch.name}/>`, () => {
  let user: UserEvent;
  let replace: Mock;
  let view: RenderResult;
  let search: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    replace = mockLocaleRouter().replace;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('with no search applied', () => {
    beforeEach(async () => {
      view = setup();
      search = screen.getByRole('searchbox', { name: MOCK_SEARCH_LABEL });
      await user.type(search, MOCK_TENANT_SLUG);
    });

    it('puts the typed search in the tenants URL once typing pauses', async () => {
      await waitOutSearchDebounce();

      expect(replace).toHaveBeenCalledExactlyOnceWith(
        `/tenants?q=${MOCK_TENANT_SLUG}`,
      );
    });

    it('keeps a sort made while the search is pending', async () => {
      view.rerender(
        <TenantsSearch
          listQuery={mockTenantsListQuery({
            sort: {
              column: TENANT_SORT_COLUMN.NAME,
              direction: SORT_DIRECTION.ASCENDING,
            },
          })}
        />,
      );
      await waitOutSearchDebounce();

      expect(replace).toHaveBeenCalledWith(
        `/tenants?sort=NAME&direction=ascending&q=${MOCK_TENANT_SLUG}`,
      );
    });
  });

  it('keeps the archived filter when searching', async () => {
    setup({ listQuery: mockTenantsListQuery({ shouldShowArchived: true }) });
    search = screen.getByRole('searchbox', { name: MOCK_SEARCH_LABEL });

    await user.type(search, `${MOCK_TENANT_SLUG}{Enter}`);

    expect(replace).toHaveBeenCalledWith(
      `/tenants?archived=1&q=${MOCK_TENANT_SLUG}`,
    );
  });

  it('returns to the unsearched tenants list when cleared', async () => {
    setup({ listQuery: mockTenantsListQuery({ search: MOCK_TENANT_SLUG }) });
    const clear = screen.getByRole('button', { name: CLEAR_SEARCH_LABEL });

    await user.click(clear);

    expect(replace).toHaveBeenCalledWith('/tenants');
  });
});
