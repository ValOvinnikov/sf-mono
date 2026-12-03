import { CONTENT_DRAFT_SAVE_DELAY_MS } from '@platform/constants/content-draft-save';
import { draftSaveState } from '@platform/utils/draft-save-state/draft-save-state';
import { useDebouncedCallback } from '@platform/utils/use-debounced-callback/use-debounced-callback';
import { useDraftRetry } from '@platform/utils/use-draft-retry/use-draft-retry';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

type TUnsavedChange<TValue> = { value: TValue };

export const useAssetAutosave = <TValue>(
  saveChange: (value: TValue) => Promise<boolean>,
) => {
  const unsavedRef = useRef<TMaybeUndefined<TUnsavedChange<TValue>>>(undefined);
  const isInFlightRef = useRef(false);
  const isQueuedRef = useRef(false);
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [failures, setFailures] = useState(0);
  const [savedAt, setSavedAt] = useState<Date>();

  const save = async () => {
    const change = unsavedRef.current;
    if (!change) return;
    if (isInFlightRef.current) {
      isQueuedRef.current = true;
      return;
    }

    isInFlightRef.current = true;
    setIsSaving(true);
    const isSaved = await saveChange(change.value).catch(() => false);
    isInFlightRef.current = false;
    setIsSaving(false);

    if (!isSaved) {
      isQueuedRef.current = false;
      setFailures((current) => current + 1);
      return;
    }
    setFailures(0);
    setSavedAt(new Date());
    if (unsavedRef.current === change) {
      unsavedRef.current = undefined;
      setHasUnsaved(false);
    }
    if (isQueuedRef.current) {
      isQueuedRef.current = false;
      void save();
    }
  };

  const timer = useDebouncedCallback(
    () => void save(),
    CONTENT_DRAFT_SAVE_DELAY_MS,
  );

  const saveOnLeave = useEffectEvent(() => void save());

  useEffect(() => () => saveOnLeave(), []);

  useDraftRetry({ failures, canRetry: !isSaving, retry: () => void save() });

  return {
    state: draftSaveState({
      isSaving,
      changedElsewhere: undefined,
      failures,
      isSaved: !hasUnsaved,
    }),
    savedAt,
    noteChange: (value: TValue) => {
      unsavedRef.current = { value };
      setHasUnsaved(true);
      timer.schedule();
    },
    saveNow: () => {
      setFailures(0);
      timer.cancel();
      void save();
    },
  };
};
