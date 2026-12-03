import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { useToast } from '@platform/context/toast-provider';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import {
  isOutcomeInvalid,
  isOutcomeRefused,
  isOutcomeSuccess,
} from '@shinefold/config';
import type { TContentProblem } from '@shinefold/config/content-model';
import { isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const NO_PROBLEMS: readonly TContentProblem[] = [];

export const usePublish = (publish: TPublishContent) => {
  const t = useTranslations('contentEditor.publish');
  const toast = useToast();
  const { draftSave, markPublished, revealProblemsUnder } =
    useContentDocumentForm();
  const [isPending, setIsPending] = useState(false);
  const [problems, setProblems] = useState(NO_PROBLEMS);

  const publishAt = async (revision: number) => {
    const result = await publish({ revision }).catch(() => undefined);

    if (result && isOutcomeSuccess(result)) {
      markPublished(result.revision);
      toast.success({ message: t('publishedToast') });
    } else if (result && isOutcomeInvalid(result)) {
      revealProblemsUnder([]);
      setProblems(result.problems);
    } else if (
      result &&
      isOutcomeRefused(result) &&
      result.reason === CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE
    ) {
      draftSave.markChangedElsewhere(result.values ?? {});
    } else {
      toast.error({ message: t('failed') });
    }
  };

  return {
    isPending,
    problems,
    closeProblems: () => setProblems(NO_PROBLEMS),
    start: async () => {
      setIsPending(true);
      const revision = await draftSave.flush();
      if (isUndefined(revision)) toast.error({ message: t('failed') });
      else await publishAt(revision);
      setIsPending(false);
    },
  };
};
