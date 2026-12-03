import {
  CONTENT_DRAFT_SAVE_DELAY_MS,
  CONTENT_DRAFT_SAVE_STATE,
} from '@platform/constants/content-draft-save';
import type {
  TSaveContentDraft,
  TSaveContentDraftResult,
} from '@platform/server/content/save-content-draft-action';
import { useDebouncedCallback } from '@platform/utils/use-debounced-callback/use-debounced-callback';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import type {
  TContentDocument,
  TMaybeUndefined,
  TReasonValues,
} from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { changedElsewhereOf } from './changed-elsewhere-of';
import { useDraftRetry } from './use-draft-retry';

type TDraftAutosaveOptions = {
  document: TContentDocument;
  revision: number;
  saveDraft: TSaveContentDraft;
  isEnabled: boolean;
};

type TSaveAttempt = {
  document: TContentDocument;
  revision: TMaybeUndefined<number>;
};

export const useDraftAutosave = ({
  document,
  revision: loadedRevision,
  saveDraft,
  isEnabled,
}: TDraftAutosaveOptions) => {
  const [revision, setRevision] = useState(loadedRevision);
  const [savedDocument, setSavedDocument] = useState(document);
  const [savedAt, setSavedAt] = useState<Date>();
  const [isSaving, setIsSaving] = useState(false);
  const [failures, setFailures] = useState(0);
  const [changedElsewhere, setChangedElsewhere] = useState<TReasonValues>();
  const [isRefused, setIsRefused] = useState(false);
  const inFlightRef = useRef<Promise<TSaveAttempt>>(undefined);

  const finish = (
    saved: TContentDocument,
    result: TMaybeUndefined<TSaveContentDraftResult>,
  ): TSaveAttempt => {
    setIsSaving(false);
    if (result && isOutcomeSuccess(result)) {
      setRevision(result.revision);
      setSavedDocument(saved);
      setSavedAt(new Date());
      setFailures(0);
      return { document: saved, revision: result.revision };
    }

    const refusal = changedElsewhereOf(result);
    if (refusal) setChangedElsewhere(refusal);
    else if (result && isOutcomeRefused(result)) setIsRefused(true);
    setFailures(failures + 1);
    return { document: saved, revision: undefined };
  };

  const save = async (
    toSave: TContentDocument,
    atRevision = revision,
  ): Promise<boolean> => {
    const running = inFlightRef.current;
    if (running) {
      const previous = await running;
      if (previous.document === toSave) return !isUndefined(previous.revision);
      return save(toSave, previous.revision ?? atRevision);
    }
    if (changedElsewhere) return false;
    if (toSave === savedDocument) return true;

    setIsSaving(true);
    const attempt = saveDraft({ document: toSave, revision: atRevision })
      .catch(() => undefined)
      .then((result) => {
        inFlightRef.current = undefined;
        return finish(toSave, result);
      });
    inFlightRef.current = attempt;
    return !isUndefined((await attempt).revision);
  };

  const timer = useDebouncedCallback(
    () => void save(document),
    CONTENT_DRAFT_SAVE_DELAY_MS,
  );

  const saveLatest = useEffectEvent(() => void save(document));

  useDraftRetry({
    failures,
    canRetry: !isSaving && !changedElsewhere && !isRefused,
    retry: () => void save(document),
  });

  useEffect(() => () => saveLatest(), []);

  const stateOf = () => {
    if (isSaving) return CONTENT_DRAFT_SAVE_STATE.SAVING;
    if (changedElsewhere) return CONTENT_DRAFT_SAVE_STATE.UNSAVED;
    if (failures > 0) return CONTENT_DRAFT_SAVE_STATE.FAILED;
    return document === savedDocument
      ? CONTENT_DRAFT_SAVE_STATE.SAVED
      : CONTENT_DRAFT_SAVE_STATE.UNSAVED;
  };

  return {
    state: stateOf(),
    savedAt,
    savedDocument,
    changedElsewhere,
    noteChange: () => {
      if (!isEnabled || changedElsewhere || isRefused) return;
      setFailures(0);
      timer.schedule();
    },
    saveNow: () => {
      setFailures(0);
      setIsRefused(false);
      return save(document);
    },
  };
};
