import { COLOR_SCHEME } from '@shinefold/config';

export const setDocumentColorScheme = (isDark: boolean): void => {
  const { classList, style } = document.documentElement;

  classList.toggle('dark', isDark);
  style.colorScheme = (
    isDark ? COLOR_SCHEME.DARK : COLOR_SCHEME.LIGHT
  ).toLowerCase();
};
