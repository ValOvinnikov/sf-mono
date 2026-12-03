import { LIST_SEARCH_DEBOUNCE_MS } from '@platform/constants/list-search';
import { act } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';

export const CLEAR_SEARCH_LABEL = makeEnTranslator('listSearch')('clearLabel');

export const waitOutSearchDebounce = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(LIST_SEARCH_DEBOUNCE_MS);
  });
};
