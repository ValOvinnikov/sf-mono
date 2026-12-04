import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePublishDate } from '@platform/components/features/content-editor/publish-date';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { useToast } from '@platform/context/toast-provider';
import type {
  TPublishContent,
  TPublishContentResult,
} from '@platform/server/content/publish-content-result';
import {
  isOutcomeInvalid,
  isOutcomeRefused,
  isOutcomeSuccess,
} from '@shinefold/config';
import type { TContentProblem } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const NO_PROBLEMS: readonly TContentProblem[] = [];

const publishedRevision = (result: TMaybeUndefined<TPublishContentResult>) =>
  result && isOutcomeSuccess(result) ? result.revision : undefined;

const refusalOf = (result: TMaybeUndefined<TPublishContentResult>) =>
  result && isOutcomeRefused(result) ? result : undefined;

export const usePublish = (publish: TMaybeUndefined<TPublishContent>) => {
  const t = useTranslations('contentEditor.publish');
  const toast = useToast();
  const { draftSave, markPublished, revealProblemsUnder, writeFieldValueNow } =
    useContentDocumentForm();
  const publishDate = usePublishDate();
  const [isPending, setIsPending] = useState(false);
  const [problems, setProblems] = useState(NO_PROBLEMS);

  const showPublished = (publishedAt: TMaybeUndefined<Date>) => {
    markPublished(publishedAt);
    toast.success({
      message:
        publishedAt && publishedAt > new Date()
          ? t('scheduledToast', { date: publishDate.formatDate(publishedAt) })
          : t('publishedToast'),
    });
  };

  const show = (
    result: TMaybeUndefined<TPublishContentResult>,
    publishedAt: TMaybeUndefined<Date>,
  ) => {
    const refusal = refusalOf(result);

    if (result && isOutcomeSuccess(result)) {
      showPublished(publishedAt);
    } else if (result && isOutcomeInvalid(result)) {
      revealProblemsUnder([]);
      setProblems(result.problems);
    } else if (refusal?.reason === CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE) {
      draftSave.noteChangedElsewhere(refusal.values ?? {});
    } else if (refusal?.reason === CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH) {
      toast.info({ message: t('nothingToPublish') });
    } else if (!draftSave.hasChangedElsewhere()) {
      toast.error({ message: t('failed') });
    }
  };

  return {
    isPending,
    problems,
    closeProblems: () => setProblems(NO_PROBLEMS),
    start: async () => {
      setIsPending(true);
      const { fieldName, date } = publishDate;
      const stampedAt = fieldName && !date ? new Date() : undefined;
      const stamped =
        fieldName && stampedAt
          ? writeFieldValueNow([{ name: fieldName }], stampedAt.toISOString())
          : undefined;
      const result = await draftSave.publishHeld(
        {
          publish: async (revision) =>
            publish?.({ revision }).catch(() => undefined),
          publishedRevision,
        },
        stamped,
      );
      show(result, date ?? stampedAt);
      setIsPending(false);
    },
  };
};
