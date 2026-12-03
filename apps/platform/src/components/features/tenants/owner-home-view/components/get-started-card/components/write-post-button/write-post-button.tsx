'use client';

import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import { adminRoutes } from '@platform/utils/routes/routes';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

export type TWritePostButtonProps = {
  tenantId: string;
};

export const WritePostButton = ({ tenantId }: TWritePostButtonProps) => {
  const t = useTranslations('getStartedCard');
  const { isPending, open } = useNewContentDocument(
    adminRoutes.dashboardContent(CONTENT_SECTION.POSTS),
  );

  const writePost = () =>
    open(
      () =>
        createContentDocumentAction(
          tenantId,
          CONTENT_SECTION.POSTS,
          POST_PAGE_TYPE,
        ),
      'startPostFailed',
    );

  return (
    <Button
      variant={BUTTON_VARIANT.LINK}
      hasArrow={true}
      isPending={isPending}
      onClick={writePost}
    >
      {t('writePost')}
    </Button>
  );
};
