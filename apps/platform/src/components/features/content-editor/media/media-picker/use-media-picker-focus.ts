import { MEDIA_SEARCH_INPUT_ID } from '@platform/constants/media';
import { useEffect } from 'react';

const findSearchInput = () => document.getElementById(MEDIA_SEARCH_INPUT_ID);

export const useMediaPickerFocus = (isListShown: boolean) => {
  useEffect(() => {
    if (isListShown) findSearchInput()?.focus();
  }, [isListShown]);

  return findSearchInput;
};
