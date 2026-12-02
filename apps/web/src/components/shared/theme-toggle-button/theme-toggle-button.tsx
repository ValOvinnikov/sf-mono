'use client';

import { ThemeToggle } from '@shinefold/ui/components/atoms/theme-toggle';
import { headerControlVariants } from '@web/components/shared/header-control';
import { THEME_STORAGE_KEY } from '@web/config/theme-script';
import { setDocumentColorScheme } from '@web/utils/set-document-color-scheme';
import { useEffect, useState } from 'react';

export const ThemeToggleButton = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // The pre-hydration theme script owns this class; there is no store to subscribe to.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const handleToggle = () => {
    const isNextDark = !isDark;

    setDocumentColorScheme(isNextDark);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, isNextDark ? 'dark' : 'light');
    } catch {
      // localStorage can throw in private browsing; the theme still applies for this page.
    }

    setIsDark(isNextDark);
  };

  return (
    <ThemeToggle
      isDark={isDark}
      onToggle={handleToggle}
      isIconFromThemeClass={true}
      className={headerControlVariants({ shape: 'square' })}
    />
  );
};
