import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useReloadEditorDocument } from '@platform/components/features/content-editor/editor-document-provider';
import { usePublishDate } from '@platform/components/features/content-editor/publish-date';
import {
  CONTENT_PUBLISH_REFUSAL,
  PUBLISH_SET_CHOICE,
  type TPublishSetChoice,
} from '@platform/constants/content-publish';
import { useToast } from '@platform/context/toast-provider';
import type {
  TPublishedSetDocument,
  TPublishSetResult,
  TSharedChange,
} from '@platform/server/content/publish-set/publish-set-types';
import { isPublishRedirectFailure } from '@platform/utils/publish-redirect-failure/publish-redirect-failure';
import { contentTypeNames } from '@platform/utils/untitled-content-title/untitled-content-title';
import {
  isOutcomeInvalid,
  isOutcomeRefused,
  isOutcomeServerError,
  isOutcomeSuccess,
} from '@shinefold/config';
import type { TContentProblem } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { useSectionPublish } from './use-section-publish';

type TPublishSetResultHandlers = {
  showProblems: (problems: readonly TContentProblem[]) => void;
  showSharedChanges: (changes: readonly TSharedChange[]) => void;
};

export const usePublishResult = ({
  showProblems,
  showSharedChanges,
}: TPublishSetResultHandlers) => {
  const t = useTranslations('contentEditor.publish');
  const tModel = useTranslations('contentModel');
  const toast = useToast();
  const {
    document,
    draftSave,
    markPublished,
    revealProblemsUnder,
    showReturnedProblems,
  } = useContentDocumentForm();
  const reload = useReloadEditorDocument();
  const { formatDate } = usePublishDate();
  const sections = useSectionPublish();

  const showPublished = async (
    published: readonly TPublishedSetDocument[],
    publishedAt: TMaybeUndefined<Date>,
    choice: TPublishSetChoice,
  ) => {
    sections.settleSections(published);
    markPublished(publishedAt);
    if (choice === PUBLISH_SET_CHOICE.COPY) {
      await reload();
      toast.success({ message: t('copiedToast') });
      return;
    }
    toast.success({
      message:
        publishedAt && publishedAt > new Date()
          ? t('scheduledToast', { date: formatDate(publishedAt) })
          : t('publishedToast'),
    });
  };

  return {
    flushSections: sections.flushSections,
    show: async (
      result: TMaybeUndefined<TPublishSetResult>,
      publishedAt: TMaybeUndefined<Date>,
      choice: TPublishSetChoice,
    ) => {
      const refusal = result && isOutcomeRefused(result) ? result : undefined;

      if (result && isOutcomeSuccess(result)) {
        showReturnedProblems(result.problems);
        if (hasArrayGotItems(result.problems)) {
          revealProblemsUnder([]);
        }
        await showPublished(result.published, publishedAt, choice);
      } else if (result && isOutcomeInvalid(result)) {
        showReturnedProblems(result.problems);
        revealProblemsUnder([]);
        showProblems(result.problems);
      } else if (
        result &&
        isOutcomeServerError(result) &&
        'hasCheckFailed' in result
      ) {
        toast.error({
          message: t('checkFailed', contentTypeNames(tModel, document._type)),
        });
      } else if (result && isPublishRedirectFailure(result)) {
        toast.error({ message: t('redirectFailed') });
      } else if (refusal?.reason === CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES) {
        showSharedChanges(refusal.sharedChanges);
      } else if (
        refusal?.reason === CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE
      ) {
        const values = refusal.values ?? {};
        if (!sections.noteSectionChangedElsewhere(values)) {
          draftSave.noteChangedElsewhere(values);
        }
      } else if (
        refusal?.reason === CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH
      ) {
        toast.info({ message: t('nothingToPublish') });
      } else if (!draftSave.hasChangedElsewhere()) {
        toast.error({ message: t('failed') });
      }
    },
  };
};
