import { COLOR_MODE, type TColorMode } from '@shinefold/config';
import { setDocumentColorScheme } from '@web/utils/set-document-color-scheme';

const PREFERS_DARK_QUERY = '(prefers-color-scheme: dark)';

export const applyPreviewColorMode = (colorMode: TColorMode): void => {
  setDocumentColorScheme(
    colorMode === COLOR_MODE.DARK ||
      (colorMode === COLOR_MODE.READER &&
        window.matchMedia(PREFERS_DARK_QUERY).matches),
  );
};
