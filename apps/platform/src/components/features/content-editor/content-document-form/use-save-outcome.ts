import type { TSaveContentDraftResult } from '@platform/server/content/save-content-draft-action';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import type {
  TContentDocument,
  TMaybeUndefined,
  TReasonValues,
} from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';
import { useRef, useState } from 'react';

import { changedElsewhereOf } from './changed-elsewhere-of';

export const useSaveOutcome = (
  loadedDocument: TContentDocument,
  loadedRevision: number,
) => {
  const [revision, setRevision] = useState(loadedRevision);
  const [savedDocument, setSavedDocument] = useState(loadedDocument);
  const [savedAt, setSavedAt] = useState<Date>();
  const [matchesPublished, setMatchesPublished] = useState(false);
  const [failures, setFailures] = useState(0);
  const [changedElsewhere, setChangedElsewhere] = useState<TReasonValues>();
  const [isRefused, setIsRefused] = useState(false);
  const latestChangedElsewhereRef = useRef<TReasonValues>(undefined);

  const noteChangedElsewhere = (values: TReasonValues) => {
    latestChangedElsewhereRef.current = values;
    setChangedElsewhere(values);
  };

  return {
    revision,
    savedDocument,
    savedAt,
    matchesPublished,
    failures,
    changedElsewhere,
    isRefused,
    record: (
      saved: TContentDocument,
      result: TMaybeUndefined<TSaveContentDraftResult>,
    ): TMaybeUndefined<number> => {
      if (result && isOutcomeSuccess(result)) {
        setRevision(result.revision);
        setSavedDocument(saved);
        setSavedAt(new Date());
        setMatchesPublished(result.matchesPublished);
        setFailures(0);
        return result.revision;
      }

      const refusal = changedElsewhereOf(result);
      if (refusal) noteChangedElsewhere(refusal);
      else if (result && isOutcomeRefused(result)) setIsRefused(true);
      setFailures((current) => current + 1);
      return undefined;
    },
    clearFailures: (isRefusalCleared: boolean) => {
      setFailures(0);
      if (isRefusalCleared) setIsRefused(false);
    },
    adoptRevision: (publishedRevision: number) => {
      setRevision(publishedRevision);
      setSavedAt(undefined);
      setMatchesPublished(false);
    },
    noteChangedElsewhere,
    hasChangedElsewhere: () => !isUndefined(latestChangedElsewhereRef.current),
  };
};
