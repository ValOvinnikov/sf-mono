import { LIST_SEARCH_DEBOUNCE_MS } from '@platform/constants/list-search';
import { useDebouncedCallback } from '@platform/utils/use-debounced-callback/use-debounced-callback';
import { useState } from 'react';

export const useListSearch = (
  appliedSearch: string,
  onSearch: (search: string) => void,
) => {
  const [value, setValue] = useState(appliedSearch);
  const [shownSearch, setShownSearch] = useState(appliedSearch);
  const [requestedSearches, setRequestedSearches] = useState<string[]>([]);
  const latestSearch = requestedSearches.at(-1) ?? appliedSearch;

  if (appliedSearch !== shownSearch) {
    setShownSearch(appliedSearch);
    const ownIndex = requestedSearches.lastIndexOf(appliedSearch);
    if (ownIndex === -1) {
      setRequestedSearches([]);
      setValue(appliedSearch);
    } else {
      setRequestedSearches(requestedSearches.slice(ownIndex + 1));
    }
  }

  const request = (nextValue: string) => {
    const search = nextValue.trim();
    if (search !== latestSearch) {
      setRequestedSearches([...requestedSearches, search]);
    }
    onSearch(search);
  };

  const debounced = useDebouncedCallback((nextValue: string) => {
    if (nextValue.trim() !== latestSearch) request(nextValue);
  }, LIST_SEARCH_DEBOUNCE_MS);

  const change = (nextValue: string) => {
    setValue(nextValue);
    debounced.schedule(nextValue);
  };

  const submit = () => {
    debounced.cancel();
    request(value);
  };

  const clear = () => {
    setValue('');
    debounced.cancel();
    request('');
  };

  return { value, change, submit, clear };
};
