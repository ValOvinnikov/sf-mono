import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePublishPageFamily } from '@platform/utils/use-publish-page-family/use-publish-page-family';
import { useTransition } from 'react';
import { fromEntries } from 'remeda';

import { useGuidePublishContext } from './guide-publish-context';
import { guidePublishPages } from './guide-publish-pages';

export const useGuidePublish = (tenantId: string, guide: TPageTreeRow) => {
  const { saves, clearUnpublished, settlePublish, flushAll } =
    useGuidePublishContext();
  const publishFamily = usePublishPageFamily(tenantId, guide.id);
  const pages = guidePublishPages(guide, saves);
  const [isPending, startPublishing] = useTransition();

  const publish = async () => {
    const flushed = await flushAll();
    const unpublished = await publishFamily(
      flushed &&
        fromEntries(
          pages.map(({ id, revision }) => [
            id,
            flushed[id] ?? saves[id]?.revision ?? revision,
          ]),
        ),
    );
    if (unpublished) settlePublish(unpublished);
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
