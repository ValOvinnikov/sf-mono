import { subscribeToNothing } from '@platform/utils/subscribe-to-nothing/subscribe-to-nothing';
import { isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';

const APPLE_PLATFORM_PATTERN = /Mac|iPhone|iPad/;

const readIsApplePlatform = () =>
  APPLE_PLATFORM_PATTERN.test(window.navigator.userAgent);

export const useShortcutHint = (key?: string) => {
  const t = useTranslations('portableTextEditorToolbar');
  const isApplePlatform = useSyncExternalStore(
    subscribeToNothing,
    readIsApplePlatform,
    () => false,
  );

  if (isUndefined(key)) return undefined;

  return {
    shortcut: t(isApplePlatform ? 'shortcutApple' : 'shortcutOther', { key }),
    ariaKeyShortcuts: `Meta+${key} Control+${key}`,
  };
};
