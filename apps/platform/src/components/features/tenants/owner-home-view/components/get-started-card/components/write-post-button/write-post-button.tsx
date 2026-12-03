'use client';

import { STEP_LINK } from '@platform/components/features/tenants/owner-home-view/components/get-started-card/step-link';
import { Button } from '@platform/components/shared/button';
import type { TAuthorPrompt } from '@platform/server/content/load-author-prompt';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { useStartNewDocument } from '@platform/utils/use-start-new-document/use-start-new-document';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

export type TFirstPostStart = {
  target: TContentListTarget;
  authorPrompt?: TAuthorPrompt;
};

export const WritePostButton = ({ target, authorPrompt }: TFirstPostStart) => {
  const t = useTranslations('getStartedCard');
  const { isPending, start, authorDialog } = useStartNewDocument(
    target,
    authorPrompt,
    'startPostFailed',
  );

  return (
    <>
      <Button
        {...STEP_LINK}
        isPending={isPending}
        onClick={() => start(POST_PAGE_TYPE)}
      >
        {t('writePost')}
      </Button>
      {authorDialog}
    </>
  );
};
