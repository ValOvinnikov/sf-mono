import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { useToast } from '@platform/context/toast-provider';
import { useRouter } from '@platform/i18n/navigation';
import { publishGuideAction } from '@platform/server/content/publish-guide-action';
import type { TUnpublishedGuidePage } from '@platform/server/content/publish-guide-result';
import { isPublishRedirectFailure } from '@platform/utils/publish-redirect-failure/publish-redirect-failure';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

export const usePublishPageFamily = (tenantId: string, topId: string) => {
  const t = useTranslations('guide');
  const tPublish = useTranslations('contentEditor.publish');
  const toast = useToast();
  const router = useRouter();

  return async (
    revisions: TMaybeUndefined<Record<string, number>>,
  ): Promise<TMaybeUndefined<TUnpublishedGuidePage[]>> => {
    const result =
      revisions &&
      (await publishGuideAction(tenantId, topId, { revisions }).catch(
        () => undefined,
      ));
    if (result && isOutcomeSuccess(result)) {
      const { publishedCount, unpublished } = result;
      if (publishedCount) {
        toast.success({
          message: t('publishedPages', { count: publishedCount }),
        });
      }
      router.refresh();
      return unpublished;
    }
    if (
      result &&
      isOutcomeRefused(result) &&
      result.reason === CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH
    ) {
      toast.info({ message: tPublish('nothingToPublish') });
    } else if (result && isPublishRedirectFailure(result)) {
      toast.error({ message: tPublish('redirectFailed') });
    } else {
      toast.error({ message: tPublish('failed') });
    }
    return undefined;
  };
};
