import { LIST_SEARCH_DEBOUNCE_MS } from '@platform/constants/list-search';
import {
  act,
  customRender,
  screen,
  type RenderResult,
} from '@platform/testing/custom-render';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ListSearch, type TListSearchProps } from './list-search';

const SEARCH_LABEL = 'Search';
const CLEAR_LABEL = 'Clear search';
const MOCK_INPUT_ID = 'mock-search';
const MOCK_SEARCH = 'acme';
const FIRST_LETTER = MOCK_SEARCH.slice(0, 1);
const REST_OF_SEARCH = MOCK_SEARCH.slice(1);

const onSearch = vi.fn();

const baseProps: TListSearchProps = {
  inputId: MOCK_INPUT_ID,
  label: SEARCH_LABEL,
  search: '',
  onSearch,
};

const setup = customRender(ListSearch, baseProps);

const getSearch = () => screen.getByRole('searchbox', { name: SEARCH_LABEL });

const waitOutDebounce = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(LIST_SEARCH_DEBOUNCE_MS);
  });
};

describe(`<${ListSearch.name}/>`, () => {
  let user: UserEvent;
  let view: RenderResult;
  let search: HTMLElement;

  const showAppliedSearch = (applied: string) => {
    view.rerender(<ListSearch {...baseProps} search={applied} />);
  };

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('with no search applied', () => {
    beforeEach(() => {
      view = setup();
      search = getSearch();
    });

    it('searches for the typed text once typing pauses', async () => {
      await user.type(search, MOCK_SEARCH);
      expect(onSearch).not.toHaveBeenCalled();

      await waitOutDebounce();

      expect(onSearch).toHaveBeenCalledExactlyOnceWith(MOCK_SEARCH);
    });

    it('searches at once when Enter is pressed, ignoring surrounding spaces', async () => {
      await user.type(search, `  ${MOCK_SEARCH} {Enter}`);
      await waitOutDebounce();

      expect(onSearch).toHaveBeenCalledExactlyOnceWith(MOCK_SEARCH);
    });

    it('offers no clear button while the field is empty', () => {
      const clear = screen.queryByRole('button', { name: CLEAR_LABEL });

      expect(clear).not.toBeInTheDocument();
    });

    it('keeps focus and the typed text when the results arrive', async () => {
      await user.type(search, `${MOCK_SEARCH}{Enter}`);
      showAppliedSearch(MOCK_SEARCH);

      expect(search).toHaveFocus();
      expect(search).toHaveValue(MOCK_SEARCH);
    });

    it('keeps newer typing when an older search lands late', async () => {
      await user.type(search, FIRST_LETTER);
      await waitOutDebounce();
      await user.type(search, REST_OF_SEARCH);
      await waitOutDebounce();

      showAppliedSearch(FIRST_LETTER);
      expect(search).toHaveValue(MOCK_SEARCH);

      showAppliedSearch(MOCK_SEARCH);
      expect(search).toHaveValue(MOCK_SEARCH);
    });

    it('shows a search applied elsewhere when the field did not request it', () => {
      showAppliedSearch(MOCK_SEARCH);

      expect(search).toHaveValue(MOCK_SEARCH);
    });
  });

  describe('with a search applied', () => {
    beforeEach(() => {
      view = setup({ search: MOCK_SEARCH });
      search = getSearch();
    });

    it('sends no search when only surrounding spaces change', async () => {
      await user.type(search, ' ');
      await waitOutDebounce();

      expect(onSearch).not.toHaveBeenCalled();
    });

    it('searches again when Enter is pressed on the unchanged text', async () => {
      await user.type(search, '{Enter}');

      expect(onSearch).toHaveBeenCalledWith(MOCK_SEARCH);
    });

    it('clears the search and keeps focus in the field', async () => {
      const clear = screen.getByRole('button', { name: CLEAR_LABEL });
      await user.click(clear);

      expect(search).toHaveValue('');
      expect(search).toHaveFocus();
      expect(onSearch).toHaveBeenCalledWith('');
    });
  });
});
