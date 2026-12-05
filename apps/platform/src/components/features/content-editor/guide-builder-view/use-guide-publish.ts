import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { useToast } from '@platform/context/toast-provider';
import { useRouter } from '@platform/i18n/navigation';
import { publishGuideAction } from '@platform/server/content/publish-guide-action';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { isPublishRedirectFailure } from '@platform/utils/publish-redirect-failure/publish-redirect-failure';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { fromEntries } from 'remeda';

import { useGuidePublishContext } from './guide-publish-context';
import { guidePublishPages } from './guide-publish-pages';

export const useGuidePublish = (tenantId: string, guide: TPageTreeRow) => {
  const t = useTranslations('guide');
  const tPublish = useTranslations('contentEditor.publish');
  const toast = useToast();
  const router = useRouter();
  const { saves, clearUnpublished, settlePublish, flushAll } =
    useGuidePublishContext();
  const pages = guidePublishPages(guide, saves);
  const [isPending, startPublishing] = useTransition();

  const publish = async () => {
    const flushed = await flushAll();
    const result =
      flushed &&
      (await publishGuideAction(tenantId, guide.id, {
        revisions: fromEntries(
          pages.map(({ id, revision }) => [
            id,
            flushed[id] ?? saves[id]?.revision ?? revision,
          ]),
        ),
      }).catch(() => undefined));
    if (result && isOutcomeSuccess(result)) {
      const { publishedCount, unpublished } = result;
      settlePublish(unpublished);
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
    } else if (result && isPublishRedirectFailure(result)) {
      toast.error({ message: tPublish('redirectFailed') });
    } else {
      toast.error({ message: tPublish('failed') });
    }
  };

  return {
    changeCount: pages.length,
    isPending,
    publish: () => {
      clearUnpublished();
      startPublishing(publish);
    },
  };
};
