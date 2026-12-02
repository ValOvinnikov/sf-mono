import { COLOR_MODE, COLOR_SCHEME, type TColorMode } from '@shinefold/config';

const PREFERS_DARK_QUERY = '(prefers-color-scheme: dark)';

export const applyPreviewColorMode = (colorMode: TColorMode): void => {
  const isDark =
    colorMode === COLOR_MODE.DARK ||
    (colorMode === COLOR_MODE.READER &&
      window.matchMedia(PREFERS_DARK_QUERY).matches);
  const { classList, style } = document.documentElement;

  classList.toggle('dark', isDark);
  style.colorScheme = (
    isDark ? COLOR_SCHEME.DARK : COLOR_SCHEME.LIGHT
  ).toLowerCase();
};
