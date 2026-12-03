import {
  useUnsavedChangesGuard,
  type TUnsavedChangesGuard,
} from '@platform/context/unsaved-changes-provider';
import { useBeforeUnloadPrompt } from '@platform/utils/use-before-unload-prompt/use-before-unload-prompt';
import { useEffect, useEffectEvent } from 'react';

type TUnsavedPageProtection = TUnsavedChangesGuard & {
  isPending: boolean;
};

const isSaveShortcut = (event: KeyboardEvent) =>
  (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's';

export const useUnsavedPageProtection = ({
  isPending,
  ...guard
}: TUnsavedPageProtection) => {
  const isDirty = guard.changeCount > 0;

  useUnsavedChangesGuard(isDirty ? guard : null);

  const handleShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (!isSaveShortcut(event)) return;
    event.preventDefault();
    if (!isPending) void guard.save();
  });

  useBeforeUnloadPrompt(isDirty);

  useEffect(() => {
    if (!isDirty) return;

    const handleKeyDown = (event: KeyboardEvent) => handleShortcut(event);

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDirty]);
};
