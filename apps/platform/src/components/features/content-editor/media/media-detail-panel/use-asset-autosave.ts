import { CONTENT_DRAFT_SAVE_DELAY_MS } from '@platform/constants/content-draft-save';
import { draftSaveState } from '@platform/utils/draft-save-state/draft-save-state';
import { useDebouncedCallback } from '@platform/utils/use-debounced-callback/use-debounced-callback';
import { useDraftRetry } from '@platform/utils/use-draft-retry/use-draft-retry';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import type { TActionOutcome } from '@shinefold/config/constants';
import type { TMaybeUndefined, TOutcome } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

type TSaveResult = TMaybeUndefined<TOutcome<TActionOutcome>>;

const isSaved = (result: TSaveResult) =>
  Boolean(result && isOutcomeSuccess(result));

const isRefusal = (result: TSaveResult) =>
  Boolean(result && isOutcomeRefused(result));

export type TAssetSavers<TChanges> = {
  [TKind in keyof TChanges]: (
    value: TChanges[TKind],
  ) => Promise<TOutcome<TActionOutcome>>;
};

export const useAssetAutosave = <TChanges extends Record<string, unknown>>(
  savers: TAssetSavers<TChanges>,
) => {
  type TKind = keyof TChanges;
  const unsavedRef = useRef(new Map<TKind, () => Promise<TSaveResult>>());
  const isInFlightRef = useRef(false);
  const isQueuedRef = useRef(false);
  const [isRefused, setIsRefused] = useState(false);
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [failures, setFailures] = useState(0);
  const [savedAt, setSavedAt] = useState<Date>();

  const save = async () => {
    const changes = [...unsavedRef.current];
    if (!hasArrayGotItems(changes)) return;
    if (isInFlightRef.current) {
      isQueuedRef.current = true;
      return;
    }

    isInFlightRef.current = true;
    setIsSaving(true);
    const results = await Promise.all(changes.map(([, send]) => send()));
    isInFlightRef.current = false;
    setIsSaving(false);

    changes.forEach(([kind, send], index) => {
      if (unsavedRef.current.get(kind) === send && isSaved(results[index])) {
        unsavedRef.current.delete(kind);
      }
    });
    setHasUnsaved(unsavedRef.current.size > 0);

    if (!results.every(isSaved)) {
      isQueuedRef.current = false;
      setIsRefused(results.some(isRefusal));
      setFailures((current) => current + 1);
      return;
    }
    setFailures(0);
    setSavedAt(new Date());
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

  useDraftRetry({
    failures,
    canRetry: !isSaving && !isRefused,
    retry: () => void save(),
  });

  const saveNow = () => {
    setIsRefused(false);
    setFailures(0);
    timer.cancel();
    void save();
  };

  const recordChange = <TKey extends TKind>(
    kind: TKey,
    value: TChanges[TKey],
  ) => {
    const send = () => savers[kind](value).catch(() => undefined);
    unsavedRef.current.set(kind, send);
    setHasUnsaved(true);
  };

  return {
    state: draftSaveState({
      isSaving,
      changedElsewhere: undefined,
      failures,
      isSaved: !hasUnsaved,
    }),
    savedAt,
    noteChange: <TKey extends TKind>(kind: TKey, value: TChanges[TKey]) => {
      recordChange(kind, value);
      timer.schedule();
    },
    saveChange: <TKey extends TKind>(kind: TKey, value: TChanges[TKey]) => {
      recordChange(kind, value);
      saveNow();
    },
    saveNow,
  };
};
