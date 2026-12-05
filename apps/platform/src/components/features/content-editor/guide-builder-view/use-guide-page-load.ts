import { loadGuidePageAction } from '@platform/server/content/load-guide-page-action';
import type { TGuidePage } from '@platform/server/content-editor/load-guide-page';
import { isOutcomeSuccess } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useState, useTransition } from 'react';
import { omit } from 'remeda';

import { useGuidePublishContext } from './guide-publish-context';

type TGuidePageLoad = { page: TMaybeUndefined<TGuidePage> };

const fetchGuidePage = async (
  tenantId: string,
  pageId: string,
): Promise<TGuidePageLoad> => {
  const result = await loadGuidePageAction(tenantId, pageId).catch(
    () => undefined,
  );

  return {
    page:
      result && isOutcomeSuccess(result)
        ? omit(result, ['outcome'])
        : undefined,
  };
};

export const useGuidePageLoad = (
  tenantId: string,
  pageId: string,
  onReloadFailed: () => void,
) => {
  const [load, setLoad] = useState<TGuidePageLoad>();
  const [isReloading, startReloading] = useTransition();
  const { publishRound } = useGuidePublishContext();

  useEffect(() => {
    let isCurrent = true;
    void fetchGuidePage(tenantId, pageId).then((next) => {
      if (isCurrent) setLoad(next);
    });
    return () => {
      isCurrent = false;
    };
  }, [tenantId, pageId, publishRound]);

  return {
    page: load?.page,
    isReloading,
    reload: () =>
      startReloading(async () => {
        const next = await fetchGuidePage(tenantId, pageId);
        if (next.page) setLoad(next);
        else onReloadFailed();
      }),
  };
};
