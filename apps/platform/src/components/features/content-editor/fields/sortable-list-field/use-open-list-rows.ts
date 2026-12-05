import { useEditorDraftSave } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

export const useOpenListRows = (onClose?: () => void) => {
  const { combined } = useEditorDraftSave();
  const [openKey, setOpenKey] = useState<TMaybeUndefined<string>>();
  const [openedKeys, setOpenedKeys] = useState<readonly string[]>([]);

  const open = (key: TMaybeUndefined<string>) => {
    setOpenKey(key);
    if (key && !openedKeys.includes(key)) setOpenedKeys([...openedKeys, key]);
  };

  return {
    openKey,
    open,
    hasOpened: (key: string) => openedKeys.includes(key),
    removeAfterSaving: async (key: string, onRemove: () => void) => {
      const isSaved =
        combined.state === CONTENT_DRAFT_SAVE_STATE.SAVED ||
        (await combined.saveNow());
      if (!isSaved) return;
      if (openKey === key) {
        open(undefined);
        onClose?.();
      }
      onRemove();
    },
  };
};
