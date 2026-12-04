import { CONTENT_DRAFT_SAVE_DELAY_MS } from '@platform/constants/content-draft-save';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-result';
import { draftSaveState } from '@platform/utils/draft-save-state/draft-save-state';
import { useDebouncedCallback } from '@platform/utils/use-debounced-callback/use-debounced-callback';
import { useDraftRetry } from '@platform/utils/use-draft-retry/use-draft-retry';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { type THeldPublish, usePublishHold } from './use-publish-hold';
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
  const hold = usePublishHold(document);
  const inFlightRef = useRef<Promise<TSaveAttempt>>(undefined);

  const save = async (
    toSave: TContentDocument,
    atRevision = revision,
    isPublishFlush = false,
  ): Promise<TMaybeUndefined<number>> => {
    if (hold.isHeld() && !isPublishFlush) return undefined;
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

  const flush = () => {
    outcome.clearFailures(true);
    return hold.awaitHold() ?? save(document);
  };

  const timer = useDebouncedCallback(
    () => void save(document),
    CONTENT_DRAFT_SAVE_DELAY_MS,
  );

  const saveLatest = useEffectEvent(() => void save(document));

  useDraftRetry({
    failures,
    canRetry:
      !isSaving && !hold.isPublishing && !changedElsewhere && !isRefused,
    retry: () => void save(document),
  });

  useEffect(() => () => saveLatest(), []);

  return {
    state: draftSaveState({
      isSaving,
      changedElsewhere,
      failures,
      isSaved: document === savedDocument,
    }),
    savedAt: outcome.savedAt,
    matchesPublished: outcome.matchesPublished,
    savedDocument,
    changedElsewhere,
    noteChange: () => {
      if (!isEnabled || changedElsewhere || isRefused) return;
      outcome.clearFailures(false);
      timer.schedule();
    },
    saveNow: async () => !isUndefined(await flush()),
    flush,
    publishHeld: <T>(request: THeldPublish<T>, toPublish = document) =>
      hold.publishHeld(request, {
        document: toPublish,
        revision,
        flush: (toSave, atRevision) => save(toSave, atRevision, true),
        save: (toSave, atRevision) => save(toSave, atRevision),
        adoptRevision: outcome.adoptRevision,
      }),
    runInsteadOfSave: async <T>(run: (atRevision: number) => Promise<T>) => {
      timer.cancel();
      const running = inFlightRef.current;
      return run(running ? ((await running).revision ?? revision) : revision);
    },
    adoptRevision: outcome.adoptRevision,
    resumeSaving: timer.schedule,
    noteChangedElsewhere: outcome.noteChangedElsewhere,
    hasChangedElsewhere: outcome.hasChangedElsewhere,
  };
};
