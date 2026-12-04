import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { useToast } from '@platform/context/toast-provider';
import { useRouter } from '@platform/i18n/navigation';
import { publishGuideAction } from '@platform/server/content/publish-guide-action';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

import { useGuidePublishState } from './guide-publish-context';

type TGuidePublishOptions = {
  tenantId: string;
  guideId: string;
  flush: () => Promise<unknown>;
};

export const useGuidePublish = ({
  tenantId,
  guideId,
  flush,
}: TGuidePublishOptions) => {
  const t = useTranslations('guide');
  const tPublish = useTranslations('contentEditor.publish');
  const toast = useToast();
  const router = useRouter();
  const { setUnpublished } = useGuidePublishState();
  const [isPending, startPublishing] = useTransition();

  const publish = async () => {
    await flush();
    const result = await publishGuideAction(tenantId, guideId).catch(
      () => undefined,
    );
    if (result && isOutcomeSuccess(result)) {
      const { publishedCount, unpublished } = result;
      setUnpublished(unpublished);
      if (publishedCount) {
        toast.success({
          message: t('publishedPages', { count: publishedCount }),
        });
      }
      router.refresh();
    } else if (
      result &&
      isOutcomeRefused(result) &&
      result.reason === CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH
    ) {
      toast.info({ message: tPublish('nothingToPublish') });
    } else {
      toast.error({ message: tPublish('failed') });
    }
  };

  return {
    isPending,
    publish: () => {
      setUnpublished([]);
      startPublishing(publish);
    },
  };
};
