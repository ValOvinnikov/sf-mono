import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePublishDateStamp } from '@platform/components/features/content-editor/publish-date';
import {
  PUBLISH_SET_CHOICE,
  type TPublishSetChoice,
} from '@platform/constants/content-publish';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import type {
  TPublishSetActions,
  TPublishSetResult,
  TSharedChange,
} from '@platform/server/content/publish-set/publish-set-types';
import { isOutcomeSuccess } from '@shinefold/config';
import type { TContentProblem } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

import { usePublishResult } from './use-publish-result';

const NO_PROBLEMS: readonly TContentProblem[] = [];

const NO_SHARED_CHANGES: readonly TSharedChange[] = [];

const publishedRevision = (result: TMaybeUndefined<TPublishSetResult>) =>
  result && isOutcomeSuccess(result) ? result.revision : undefined;

export const usePublish = (
  publish: TMaybeUndefined<TPublishContent>,
  publishSet: TMaybeUndefined<TPublishSetActions>,
) => {
  const { draftSave } = useContentDocumentForm();
  const { stamp, unstamp } = usePublishDateStamp();
  const [isPending, setIsPending] = useState(false);
  const [problems, setProblems] = useState(NO_PROBLEMS);
  const [sharedChanges, setSharedChanges] = useState(NO_SHARED_CHANGES);
  const { show, flushSections, hasSectionDraft } = usePublishResult({
    showProblems: setProblems,
    showSharedChanges: setSharedChanges,
  });

  const request = async (
    revision: number,
    choice: TPublishSetChoice,
  ): Promise<TMaybeUndefined<TPublishSetResult>> => {
    if (!publishSet) {
      const result = await publish?.({ revision });
      return result && isOutcomeSuccess(result)
        ? { ...result, published: [] }
        : result;
    }

    const memberRevisions = await flushSections();
    if (!memberRevisions) return undefined;
    const action =
      choice === PUBLISH_SET_CHOICE.COPY
        ? publishSet.copyForThisPage
        : publishSet.publish;

    return action({
      revision,
      memberRevisions,
      isEverywhere: choice !== PUBLISH_SET_CHOICE.ASK,
    });
  };

  return {
    isPending,
    hasSectionDraft: Boolean(publishSet) && hasSectionDraft,
    problems,
    closeProblems: () => setProblems(NO_PROBLEMS),
    sharedChanges,
    closeSharedChanges: () => setSharedChanges(NO_SHARED_CHANGES),
    start: async (choice: TPublishSetChoice = PUBLISH_SET_CHOICE.ASK) => {
      setSharedChanges(NO_SHARED_CHANGES);
      setIsPending(true);
      const { publishedAt, stamped } = stamp();
      const result = await draftSave.publishHeld(
        {
          publish: async (revision) =>
            request(revision, choice).catch(() => undefined),
          publishedRevision,
        },
        stamped,
      );
      if (stamped && !(result && isOutcomeSuccess(result))) unstamp();
      await show(result, publishedAt, choice);
      setIsPending(false);
    },
  };
};
