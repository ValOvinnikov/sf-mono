import {
  CONTENT_DRAFT_RETRY_DELAYS_MS,
  CONTENT_DRAFT_SAVE_DELAY_MS,
  CONTENT_DRAFT_SAVE_STATE,
  type TContentDraftSaveState,
} from '@platform/constants/content-draft-save';
import type {
  TSaveContentDraft,
  TSaveContentDraftResult,
} from '@platform/server/content/save-content-draft-action';
import { isOutcomeSuccess } from '@shinefold/config';
import type {
  TContentDocument,
  TMaybeUndefined,
  TReasonValues,
} from '@shinefold/config/types';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { changedElsewhereOf } from './changed-elsewhere-of';

type TDraftAutosaveOptions = {
  document: TContentDocument;
  revision: number;
  saveDraft: TSaveContentDraft;
  isEnabled: boolean;
};

export const useDraftAutosave = ({
  document,
  revision,
  saveDraft,
  isEnabled,
}: TDraftAutosaveOptions) => {
  const [state, setState] = useState<TContentDraftSaveState>(
    CONTENT_DRAFT_SAVE_STATE.SAVED,
  );
  const [savedAt, setSavedAt] = useState<Date>();
  const [savedDocument, setSavedDocument] = useState(document);
  const [changedElsewhere, setChangedElsewhere] = useState<TReasonValues>();
  const documentRef = useRef(document);
  const savedDocumentRef = useRef(document);
  const revisionRef = useRef(revision);
  const inFlightRef = useRef<Promise<boolean>>(undefined);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const failuresRef = useRef(0);
  const isStoppedRef = useRef(false);

  const schedule = (delay: number) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => void saveNow(), delay);
  };

  const finish = (
    saved: TContentDocument,
    result: TMaybeUndefined<TSaveContentDraftResult>,
  ): boolean => {
    if (result && isOutcomeSuccess(result)) {
      revisionRef.current = result.revision;
      savedDocumentRef.current = saved;
      setSavedDocument(saved);
      failuresRef.current = 0;
      setSavedAt(new Date());
      setState(
        documentRef.current === saved
          ? CONTENT_DRAFT_SAVE_STATE.SAVED
          : CONTENT_DRAFT_SAVE_STATE.UNSAVED,
      );
      return true;
    }

    const refusal = changedElsewhereOf(result);
    const retryDelay = CONTENT_DRAFT_RETRY_DELAYS_MS[failuresRef.current];
    failuresRef.current += 1;
    isStoppedRef.current = Boolean(refusal);
    if (refusal) setChangedElsewhere(refusal);
    else if (retryDelay) schedule(retryDelay);
    setState(
      refusal
        ? CONTENT_DRAFT_SAVE_STATE.UNSAVED
        : CONTENT_DRAFT_SAVE_STATE.FAILED,
    );
    return false;
  };

  const saveNow = async (): Promise<boolean> => {
    clearTimeout(timerRef.current);
    if (inFlightRef.current) {
      await inFlightRef.current;
      return saveNow();
    }

    const toSave = documentRef.current;
    if (isStoppedRef.current) return false;
    if (toSave === savedDocumentRef.current) return true;

    setState(CONTENT_DRAFT_SAVE_STATE.SAVING);
    const inFlight = saveDraft({
      document: toSave,
      revision: revisionRef.current,
    })
      .catch(() => undefined)
      .then((result) => {
        inFlightRef.current = undefined;
        return finish(toSave, result);
      });
    inFlightRef.current = inFlight;
    return inFlight;
  };

  const handleChange = useEffectEvent((changed: TContentDocument) => {
    documentRef.current = changed;
    if (!isEnabled || isStoppedRef.current) return;
    if (changed === savedDocumentRef.current) return;

    failuresRef.current = 0;
    if (!inFlightRef.current) setState(CONTENT_DRAFT_SAVE_STATE.UNSAVED);
    schedule(CONTENT_DRAFT_SAVE_DELAY_MS);
  });

  useEffect(() => handleChange(document), [document]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return {
    state,
    savedAt,
    savedDocument,
    changedElsewhere,
    saveNow: () => {
      failuresRef.current = 0;
      return saveNow();
    },
  };
};
