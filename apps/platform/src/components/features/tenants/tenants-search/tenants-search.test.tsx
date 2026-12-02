import { LIST_SEARCH_DEBOUNCE_MS } from '@platform/constants/list-search';
import {
  act,
  customRender,
  screen,
  type RenderResult,
} from '@platform/testing/custom-render';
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

const SEARCH_LABEL = 'Search tenants';
const CLEAR_LABEL = 'Clear search';

const setup = customRender(TenantsSearch, {
  listQuery: mockTenantsListQuery(),
});

const waitOutDebounce = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(LIST_SEARCH_DEBOUNCE_MS);
  });
};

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
      search = screen.getByRole('searchbox', { name: SEARCH_LABEL });
      await user.type(search, MOCK_TENANT_SLUG);
    });

    it('puts the typed search in the tenants URL once typing pauses', async () => {
      await waitOutDebounce();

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
      await waitOutDebounce();

      expect(replace).toHaveBeenCalledWith(
        `/tenants?sort=NAME&direction=ascending&q=${MOCK_TENANT_SLUG}`,
      );
    });
  });

  it('keeps the archived filter when searching', async () => {
    setup({ listQuery: mockTenantsListQuery({ shouldShowArchived: true }) });
    search = screen.getByRole('searchbox', { name: SEARCH_LABEL });

    await user.type(search, `${MOCK_TENANT_SLUG}{Enter}`);

    expect(replace).toHaveBeenCalledWith(
      `/tenants?archived=1&q=${MOCK_TENANT_SLUG}`,
    );
  });

  it('returns to the unsearched tenants list when cleared', async () => {
    setup({ listQuery: mockTenantsListQuery({ search: MOCK_TENANT_SLUG }) });
    const clear = screen.getByRole('button', { name: CLEAR_LABEL });

    await user.click(clear);

    expect(replace).toHaveBeenCalledWith('/tenants');
  });
});
