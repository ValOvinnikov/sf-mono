import { OpenPreviewButton } from '@platform/components/features/content-editor/open-preview-button';
import { PublishAction } from '@platform/components/features/content-editor/publish-action';
import { CONTENT_PUBLISH_BAR_TEST_ID } from '@platform/constants/content-editor';
import { useTranslations } from 'next-intl';

import { publishBarVariants } from './publish-bar-variants';

type TPublishBarProps = {
  previewHref?: string;
};

export const PublishBar = ({ previewHref }: TPublishBarProps) => {
  const t = useTranslations('contentEditor');

  return (
    <div
      className={publishBarVariants()}
      data-testid={CONTENT_PUBLISH_BAR_TEST_ID}
    >
      {previewHref && (
        <OpenPreviewButton href={previewHref}>
          {t('openPreview')}
        </OpenPreviewButton>
      )}
      <PublishAction />
    </div>
  );
};
