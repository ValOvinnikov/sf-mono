import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { useToast } from '@platform/context/toast-provider';
import { useRouter } from '@platform/i18n/navigation';
import type { TMovePageResult } from '@platform/server/content/move-page-action';
import type { TPageTreeChangeResult } from '@platform/server/content/reorder-section-pages-action';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

export const usePageTreeChange = (onRefused: () => void) => {
  const t = useTranslations('pageTree');
  const tList = useTranslations('contentList');
  const toast = useToast();
  const router = useRouter();
  const [, startTransition] = useTransition();

  const failureMessage = (result: TPageTreeChangeResult | TMovePageResult) => {
    if (!isOutcomeRefused(result)) return t('moveFailed');

    if (result.reason === CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE) {
      return t('changedElsewhere');
    }

    return tList(
      result.reason === CONTENT_DRAFT_SAVE_REFUSAL.ARCHIVED
        ? 'refusal.ARCHIVED'
        : 'refusal.NOT_FOUND',
    );
  };

  return (request: () => Promise<TPageTreeChangeResult | TMovePageResult>) =>
    startTransition(async () => {
      const result = await request();

      if (!isOutcomeSuccess(result)) {
        onRefused();
        toast.error({ message: failureMessage(result) });
      }

      router.refresh();
    });
};
