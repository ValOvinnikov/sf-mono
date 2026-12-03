import { CONTENT_DRAFT_SAVE_DELAY_MS } from '@platform/constants/content-draft-save';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import { useDebouncedCallback } from '@platform/utils/use-debounced-callback/use-debounced-callback';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { draftSaveState } from './draft-save-state';
import { useDraftRetry } from './use-draft-retry';
import { useSaveOutcome } from './use-save-outcome';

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

type THeldPublish<T> = {
  publish: (revision: number) => Promise<T>;
  publishedRevision: (result: T) => TMaybeUndefined<number>;
};

export const useDraftAutosave = ({
  document,
  revision: loadedRevision,
  saveDraft,
  isEnabled,
}: TDraftAutosaveOptions) => {
  const outcome = useSaveOutcome(document, loadedRevision);
  const { revision, savedDocument, failures, changedElsewhere, isRefused } =
    outcome;
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const inFlightRef = useRef<Promise<TSaveAttempt>>(undefined);
  const isHeldRef = useRef(false);

  const save = async (
    toSave: TContentDocument,
    atRevision = revision,
    isPublishFlush = false,
  ): Promise<TMaybeUndefined<number>> => {
    if (isHeldRef.current && !isPublishFlush) return undefined;
    const running = inFlightRef.current;
    if (running) {
      const previous = await running;
      if (previous.document === toSave) return previous.revision;
      return save(toSave, previous.revision ?? atRevision, isPublishFlush);
    }
    if (changedElsewhere) return undefined;
    if (toSave === savedDocument) return atRevision;

    setIsSaving(true);
    const attempt = saveDraft({ document: toSave, revision: atRevision })
      .catch(() => undefined)
      .then((result) => {
        inFlightRef.current = undefined;
        setIsSaving(false);
        return { document: toSave, revision: outcome.record(toSave, result) };
      });
    inFlightRef.current = attempt;
    return (await attempt).revision;
  };

  const timer = useDebouncedCallback(
    () => void save(document),
    CONTENT_DRAFT_SAVE_DELAY_MS,
  );

  const saveLatest = useEffectEvent(() => void save(document));

  useDraftRetry({
    failures,
    canRetry: !isSaving && !isPublishing && !changedElsewhere && !isRefused,
    retry: () => void save(document),
  });

  useEffect(() => () => saveLatest(), []);
  useEffect(() => {
    if (!isPublishing) saveLatest();
  }, [isPublishing]);

  return {
    state: draftSaveState({
      isSaving,
      changedElsewhere,
      failures,
      isSaved: document === savedDocument,
    }),
    savedAt: outcome.savedAt,
    savedDocument,
    changedElsewhere,
    noteChange: () => {
      if (!isEnabled || changedElsewhere || isRefused) return;
      outcome.clearFailures(false);
      timer.schedule();
    },
    saveNow: async () => {
      outcome.clearFailures(true);
      return !isUndefined(await save(document));
    },
    publishHeld: async <T>({
      publish,
      publishedRevision,
    }: THeldPublish<T>): Promise<TMaybeUndefined<T>> => {
      isHeldRef.current = true;
      setIsPublishing(true);
      try {
        const flushed = await save(document, revision, true);
        if (isUndefined(flushed)) return undefined;
        const result = await publish(flushed);
        const published = publishedRevision(result);
        if (!isUndefined(published)) outcome.adoptRevision(published);
        return result;
      } finally {
        isHeldRef.current = false;
        setIsPublishing(false);
      }
    },
    noteChangedElsewhere: outcome.noteChangedElsewhere,
  };
};
